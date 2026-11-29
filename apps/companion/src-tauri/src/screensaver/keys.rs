//! Enter and Escape on an interactive dashboard, taken before the page sees
//! them: the dashboard covers every display, so closing it must not depend on
//! a page that may have stopped answering. The monitor only sees events sent
//! to this app, so it needs no permission.

use std::cell::RefCell;
use std::ptr::{NonNull, null_mut};
use std::sync::Arc;

use block2::RcBlock;
use objc2::rc::Retained;
use objc2::runtime::AnyObject;
use objc2_app_kit::{NSEvent, NSEventMask, NSEventModifierFlags, NSWindow};
use tauri::{AppHandle, Manager, Runtime};

use super::windows::is_interactive;

/// `kVK_Return`, `kVK_ANSI_KeypadEnter` and `kVK_Escape`: physical keys, the
/// same under every keyboard layout and input method.
const RETURN: u16 = 36;
const KEYPAD_ENTER: u16 = 76;
const ESCAPE: u16 = 53;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub(crate) enum Key {
    Enter,
    Escape,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Verdict {
    /// Acts on the key, and the page never sees it.
    Act(Key),
    /// Keeps a held key from the page without acting on it again.
    Swallow,
    Pass,
}

fn judge(code: u16, modified: bool, repeat: bool) -> Verdict {
    let key = match code {
        RETURN | KEYPAD_ENTER => Key::Enter,
        ESCAPE => Key::Escape,
        _ => return Verdict::Pass,
    };
    if modified {
        Verdict::Pass
    } else if repeat {
        Verdict::Swallow
    } else {
        Verdict::Act(key)
    }
}

/// Called with the key and the label of the dashboard window it went to, if
/// it went to one.
pub(crate) type OnKey = Arc<dyn Fn(Key, Option<String>) + Send + Sync>;

thread_local! {
    /// The installed monitor; only the main thread ever holds one.
    static MONITOR: RefCell<Option<Retained<AnyObject>>> = const { RefCell::new(None) };
}

/// Starts watching; does nothing while already watching.
pub(crate) fn watch<R: Runtime>(app: &AppHandle<R>, on_key: &OnKey) {
    let on_key = Arc::clone(on_key);
    let windows = app.clone();
    let _ = app.run_on_main_thread(move || {
        MONITOR.with_borrow_mut(|monitor| {
            if monitor.is_none() {
                *monitor = install(windows, on_key);
            }
        });
    });
}

pub(crate) fn unwatch<R: Runtime>(app: &AppHandle<R>) {
    let _ = app.run_on_main_thread(|| {
        if let Some(monitor) = MONITOR.take() {
            // SAFETY: the token came from `addLocalMonitorForEventsMatchingMask`
            // and leaves the slot here, so it is removed exactly once.
            unsafe { NSEvent::removeMonitor(&monitor) };
        }
    });
}

/// The label of the dashboard window AppKit knows by this number.
fn label_of<R: Runtime>(app: &AppHandle<R>, number: isize) -> Option<String> {
    app.webview_windows()
        .into_iter()
        .filter(|(label, _)| is_interactive(label))
        .find(|(_, window)| {
            window.ns_window().is_ok_and(|ns_window| {
                // SAFETY: Tauri returns its live NSWindow, and the monitor
                // runs on the main thread.
                unsafe { ns_window.cast::<NSWindow>().as_ref() }
                    .is_some_and(|ns_window| ns_window.windowNumber() == number)
            })
        })
        .map(|(label, _)| label)
}

fn install<R: Runtime>(app: AppHandle<R>, on_key: OnKey) -> Option<Retained<AnyObject>> {
    let block = RcBlock::new(move |event: NonNull<NSEvent>| -> *mut NSEvent {
        // SAFETY: AppKit passes a live event for the length of this call.
        let pressed = unsafe { event.as_ref() };
        let modified = pressed.modifierFlags().intersects(
            NSEventModifierFlags::Command
                | NSEventModifierFlags::Option
                | NSEventModifierFlags::Control
                | NSEventModifierFlags::Shift,
        );
        match judge(pressed.keyCode(), modified, pressed.isARepeat()) {
            Verdict::Act(key) => {
                on_key(key, label_of(&app, pressed.windowNumber()));
                null_mut()
            }
            Verdict::Swallow => null_mut(),
            Verdict::Pass => event.as_ptr(),
        }
    });
    // SAFETY: the block returns the event it was given or null, as AppKit
    // asks, and only forwards a key through a thread-safe callback.
    unsafe { NSEvent::addLocalMonitorForEventsMatchingMask_handler(NSEventMask::KeyDown, &block) }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn both_enter_keys_and_escape_act() {
        assert_eq!(judge(36, false, false), Verdict::Act(Key::Enter));
        assert_eq!(judge(76, false, false), Verdict::Act(Key::Enter));
        assert_eq!(judge(53, false, false), Verdict::Act(Key::Escape));
    }

    #[test]
    fn a_held_key_acts_once_and_never_reaches_the_page() {
        assert_eq!(judge(36, false, true), Verdict::Swallow);
        assert_eq!(judge(53, false, true), Verdict::Swallow);
    }

    #[test]
    fn keys_with_a_modifier_pass() {
        assert_eq!(judge(36, true, false), Verdict::Pass);
        assert_eq!(judge(53, true, true), Verdict::Pass);
    }

    #[test]
    fn every_other_key_goes_to_the_page() {
        // f, 1, left arrow
        for code in [3, 18, 123] {
            assert_eq!(judge(code, false, false), Verdict::Pass);
            assert_eq!(judge(code, false, true), Verdict::Pass);
        }
    }
}
