//! Hands the keyboard back to the app that had it before an interactive
//! dashboard. Opening the menu bar panel already makes this app the active
//! one, so the app before it is remembered as apps come to the front.

use std::ptr::NonNull;
use std::sync::atomic::{AtomicI32, Ordering};

use block2::RcBlock;
use objc2::{MainThreadMarker, available};
use objc2_app_kit::{
    NSApplication, NSApplicationActivationOptions, NSRunningApplication, NSWorkspace,
    NSWorkspaceApplicationKey, NSWorkspaceDidActivateApplicationNotification,
};
use objc2_foundation::NSNotification;
use tauri::{AppHandle, Runtime};

/// The process that was last in front and is not this one; 0 before any.
static PREVIOUS: AtomicI32 = AtomicI32::new(0);

fn remember(app: &NSRunningApplication) {
    let pid = app.processIdentifier();
    if is_other_app(pid, std::process::id()) {
        PREVIOUS.store(pid, Ordering::Relaxed);
    }
}

/// An app without a process reports -1.
fn is_other_app(pid: i32, own: u32) -> bool {
    u32::try_from(pid).is_ok_and(|pid| pid != 0 && pid != own)
}

/// Remembers each app that comes to the front, for the app's life.
pub(crate) fn watch<R: Runtime>(app: &AppHandle<R>) {
    let _ = app.run_on_main_thread(|| {
        let workspace = NSWorkspace::sharedWorkspace();
        if let Some(front) = workspace.frontmostApplication() {
            remember(&front);
        }
        let block = RcBlock::new(|notification: NonNull<NSNotification>| {
            // SAFETY: the center passes a live notification for this call.
            let Some(info) = (unsafe { notification.as_ref() }).userInfo() else {
                return;
            };
            // SAFETY: AppKit exports this constant for the process's life.
            let key = unsafe { NSWorkspaceApplicationKey };
            if let Some(front) = info
                .objectForKey(key)
                .and_then(|app| app.downcast::<NSRunningApplication>().ok())
            {
                remember(&front);
            }
        });
        // SAFETY: no sender object is matched, and a nil queue runs the block
        // on the posting thread; the block only stores a process id.
        let _observer = unsafe {
            workspace
                .notificationCenter()
                .addObserverForName_object_queue_usingBlock(
                    Some(NSWorkspaceDidActivateApplicationNotification),
                    None,
                    None,
                    &block,
                )
        };
        // Registered for the app's life; nothing ever removes it.
    });
}

/// Gives the front back to the app that had it, if this app still holds it.
pub(crate) fn hand_back<R: Runtime>(app: &AppHandle<R>) {
    let _ = app.run_on_main_thread(|| {
        let Some(main_thread) = MainThreadMarker::new() else {
            return;
        };
        let own = NSApplication::sharedApplication(main_thread);
        if !own.isActive() {
            return;
        }
        let pid = PREVIOUS.load(Ordering::Relaxed);
        let Some(previous) = NSRunningApplication::runningApplicationWithProcessIdentifier(pid)
            .filter(|previous| !previous.isTerminated())
        else {
            return;
        };
        // Activation is a request: macOS may decline it, and then the user's
        // next click picks the app.
        if available!(macos = 14.0) {
            own.yieldActivationToApplication(&previous);
            let _ = previous.activateFromApplication_options(
                &NSRunningApplication::currentApplication(),
                NSApplicationActivationOptions::empty(),
            );
        } else {
            let _ = previous.activateWithOptions(NSApplicationActivationOptions::empty());
        }
    });
}

#[cfg(test)]
mod tests {
    use super::is_other_app;

    #[test]
    fn only_another_running_app_is_remembered() {
        assert!(is_other_app(501, 42));
        assert!(!is_other_app(42, 42));
        assert!(!is_other_app(0, 42));
        assert!(!is_other_app(-1, 42));
    }
}
