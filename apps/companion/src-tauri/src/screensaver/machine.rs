//! The screensaver's decisions, free of the OS: events in, actions out.

use std::time::Duration;

use serde::Deserialize;

/// Mirrors `ScreensaverConfig` in application/screensaver.ts, stored under
/// the `screensaver` preference key.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub(crate) struct Config {
    pub(crate) enabled: bool,
}

impl Config {
    /// Reads the switch and falls back to off, as
    /// `sanitizeScreensaverConfig()` does, so Settings and this service
    /// always read a damaged value the same way. Fields the feature no longer
    /// uses (`idleMinutes`) are ignored.
    pub(crate) fn from_store_value(value: Option<serde_json::Value>) -> Self {
        Self {
            enabled: value
                .as_ref()
                .and_then(|value| value.get("enabled"))
                .and_then(serde_json::Value::as_bool)
                .unwrap_or_default(),
        }
    }
}

const RUNTIME_SCHEMA_VERSION: u64 = 1;

/// The runtime v1 document (`WorkbranchRuntimeDocument` in packages/contract),
/// held to the contract as strictly as `parseRuntimeDocument()` holds it for
/// the board, so a document the board rejects keeps nothing awake.
#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct RuntimeDocument {
    schema_version: u64,
    sessions: Vec<RuntimeSession>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
#[expect(
    dead_code,
    reason = "every field is checked against the contract; only state and observation are read"
)]
struct RuntimeSession {
    workspace: String,
    provider: Provider,
    session_id: String,
    agent_id: String,
    turn_id: String,
    state: SessionState,
    observation: Observation,
    reason: String,
    prompt: String,
    activity: String,
    response: String,
    outcome: String,
    updated_at: u64,
    state_changed_at: u64,
}

#[derive(Deserialize)]
#[serde(rename_all = "lowercase")]
enum Provider {
    Claude,
    Codex,
    Grok,
}

#[derive(Deserialize)]
#[serde(rename_all = "lowercase")]
enum SessionState {
    Running,
    Waiting,
    Finished,
    Idle,
}

#[derive(Deserialize)]
#[serde(rename_all = "lowercase")]
enum Observation {
    Observed,
    Uncertain,
    Stale,
}

/// "작업 중": an observed session that is running or waiting for the user,
/// the same reading as `runtimeRole()` in application/state.ts. A document
/// that breaks the contract counts as idle, so a broken or mismatched CLI
/// never pins the Mac awake.
pub(crate) fn is_working(document: &str) -> bool {
    serde_json::from_str::<RuntimeDocument>(document).is_ok_and(|document| {
        document.schema_version == RUNTIME_SCHEMA_VERSION
            && document.sessions.iter().any(|session| {
                matches!(session.observation, Observation::Observed)
                    && matches!(session.state, SessionState::Running | SessionState::Waiting)
            })
    })
}

#[derive(Clone, Debug, Eq, PartialEq)]
pub(crate) enum Event {
    Config(Config),
    /// Whether agents work, from a runtime document that was read.
    Working(bool),
    /// A runtime read failed, at this time since the Unix epoch.
    Unreadable(Duration),
    /// The macOS screen saver started (`true`) or stopped (`false`), as its
    /// notifications tell, where the session cannot be asked.
    Saver(bool),
    /// A reading of the session, taken on every poll and whenever macOS says
    /// the screen locked or unlocked or the screen saver started or stopped:
    /// when it was taken (on a monotonic clock), time since the last keyboard
    /// or mouse input, whether the session reads as locked, and whether its
    /// screen saver runs (`None` where macOS cannot be asked). The session,
    /// not a notification, is the truth, so a stray or missed notification
    /// never misleads the machine.
    Sample {
        at: Duration,
        idle: Duration,
        locked: bool,
        saver: Option<bool>,
    },
    /// The menu bar panel or Settings asked for an interactive dashboard.
    Open,
    /// Enter or the close button, on an interactive dashboard.
    Close,
    /// Escape, in the interactive window with this label, at this time on the
    /// samples' clock.
    Escape {
        at: Duration,
        label: String,
    },
    /// The page took this Escape as a step back.
    EscapeHandled(u64),
}

#[derive(Clone, Debug, Eq, PartialEq)]
pub(crate) enum Action {
    /// Keeps the system from idle sleep, so agents go on working, with the
    /// screen locked or not (COMP001 R2), and so a covering dashboard stays
    /// up after the work is done (COMP002 R8).
    HoldAwake,
    ReleaseAwake,
    /// Keeps the display on while the screen saver or the lock screen is up,
    /// so the dashboard stays in view (COMP002 R2).
    HoldDisplay,
    ReleaseDisplay,
    /// Shows the dashboard above the screen saver and the lock screen.
    ShowDashboard,
    HideDashboard,
    /// Asks for the session lock, so the dashboard never covers a screen
    /// saver that would end without a password (COMP002 R3).
    LockScreen,
    /// Shows the dashboard at the desk, taking the keyboard: only its own
    /// keys, a lock or the screen saver close it, and nothing locks.
    ShowInteractive,
    /// Asks the page in this window to step back for an Escape, or to close.
    AskPage {
        label: String,
        serial: u64,
    },
}

/// How often the session is read while agents work.
pub(crate) const IDLE_POLL: Duration = Duration::from_secs(1);
/// How often it is read while the dashboard shows or a lock is awaited, to
/// catch input and the lock quickly.
pub(crate) const INPUT_POLL: Duration = Duration::from_millis(250);
/// How often it is read while a page is asked about an Escape.
pub(crate) const ESCAPE_POLL: Duration = Duration::from_millis(50);
/// How long a page may take to answer an Escape. A page that does not has
/// stopped, and the dashboard over every display closes.
pub(crate) const ESCAPE_GRACE: Duration = Duration::from_millis(500);
/// How long input must pause, with the screen saver or the lock screen up,
/// before the dashboard shows. Someone typing the password keeps it away;
/// the screen saver itself starts after a far longer pause, so it is
/// covered at once.
pub(crate) const SHOW_AFTER: Duration = Duration::from_secs(15);
/// How long the screen saver or the lock screen stays covered, and the Mac
/// awake, with no agent at work (COMP002 R8). It counts from the later of
/// the cover starting and the last agent stopping, so stepping away right
/// after the agents finished still shows their results; past it macOS takes
/// the display and sleep back, so a night away never pins the Mac awake.
pub(crate) const COVER_WITHOUT_WORK: Duration = Duration::from_secs(30 * 60);
/// How long failed runtime reads keep the last reading of whether agents
/// work. A read can fail for a moment (a timeout, the CLI mid-upgrade) while
/// agents go on working; reads that keep failing must not pin the Mac awake.
pub(crate) const UNREADABLE_GRACE: Duration = Duration::from_secs(180);
/// Samples to wait for each lock request to land (~2 s).
pub(crate) const LOCK_WAIT_SAMPLES: u8 = 8;
/// Times the lock is asked for before giving up on it for this screen saver
/// (~6 s).
pub(crate) const LOCK_ATTEMPTS: u8 = 3;
/// Samples the dashboard ignores input for once it shows over the lock
/// screen (~1 s), so a stray reading while macOS raises the lock screen
/// never takes it straight down again.
pub(crate) const LIVE_GRACE_SAMPLES: u8 = 4;

/// What covers the screen, with the samples taken since it showed.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
enum Shown {
    #[default]
    Nothing,
    Live(u8),
    Interactive,
}

/// An Escape the page has not answered.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
struct PendingEscape {
    serial: u64,
    at: Duration,
}

/// Where the lock asked for under a running screen saver stands.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
enum LockRequest {
    /// Nothing asked for.
    #[default]
    None,
    /// Asked for `attempts` times, the latest `samples` readings ago.
    Awaiting { attempts: u8, samples: u8 },
    /// Never landed: left to macOS until this screen saver ends.
    GaveUp,
}

#[derive(Debug, Default)]
pub(crate) struct Machine {
    config: Config,
    working: bool,
    /// When runtime reads started failing, while they keep failing.
    unreadable_since: Option<Duration>,
    /// Whether the login session reads as locked.
    locked: bool,
    /// Whether the macOS screen saver runs.
    saver: bool,
    /// Set when someone signs in. A reading that the screen saver still runs
    /// is not believed again until one reads it stopped or a new one starts,
    /// so a late reading never locks the Mac just after it was unlocked
    /// (Touch ID leaves no keyboard or mouse input to hold the lock off).
    saver_stale: bool,
    /// When this cover first had no agent at work: the screen saver or the
    /// lock came with nothing at work, or the work ended under it. Set on the
    /// next reading, cleared once work resumes or the cover ends.
    without_work_since: Option<Duration>,
    /// Set once `COVER_WITHOUT_WORK` has run out for this cover; nothing is
    /// covered again until work resumes or the screen is unlocked.
    cover_spent: bool,
    /// Whether the system is held awake.
    awake: bool,
    /// Whether the display is held on.
    display: bool,
    shown: Shown,
    /// Set only while an interactive dashboard shows.
    escape: Option<PendingEscape>,
    /// Escapes asked about so far; never reset, so a late answer to an old
    /// one never matches a new one.
    escapes: u64,
    lock_request: LockRequest,
    /// The latest idle sample; dropped whenever nothing is sampled, since an
    /// old reading would look like input.
    idle: Option<Duration>,
    /// Whether macOS offers an immediate lock here (COMP001 R7).
    lock_available: bool,
}

impl Machine {
    pub(crate) fn new(lock_available: bool) -> Self {
        Self {
            lock_available,
            ..Self::default()
        }
    }

    /// The feature is on and agents work: the system stays awake, even with
    /// the screen locked, since a lock stops no agent but sleep does.
    fn keeps_awake(&self) -> bool {
        self.config.enabled && self.working
    }

    /// Whether macOS has put up its screen saver or its lock screen.
    fn away(&self) -> bool {
        self.locked || self.saver
    }

    /// Covered: the feature is on, macOS has put up its screen saver or its
    /// lock screen, and agents work or `COVER_WITHOUT_WORK` has not run out
    /// (COMP002 R8). The display and the system then stay awake and the
    /// dashboard shows on top. At the desk nothing here holds the display,
    /// so the screen saver, the lock and display sleep follow the macOS
    /// settings.
    fn covered(&self) -> bool {
        self.config.enabled && self.away() && (self.working || !self.cover_spent)
    }

    /// Starts, runs out or clears the time this cover may last with no agent
    /// at work. Only a reading of the session carries the time (`at`), so the
    /// clock starts on the first reading after the cover lost its work. Only
    /// work or signing in clears it: turning the feature off and on under the
    /// same lock keeps a spent cover spent.
    fn track_cover_without_work(&mut self, at: Option<Duration>) {
        if !self.away() || self.working {
            self.without_work_since = None;
            self.cover_spent = false;
            return;
        }
        if !self.config.enabled {
            return;
        }
        if let Some(at) = at {
            let since = *self.without_work_since.get_or_insert(at);
            if at.saturating_sub(since) >= COVER_WITHOUT_WORK {
                self.cover_spent = true;
            }
        }
    }

    /// Whether the dashboard may show now. Where the Mac can lock, only over
    /// a session that reads as locked, so the dashboard never claims a lock
    /// that is not there and input never reveals the desktop without a
    /// password (COMP002 R3).
    fn may_show(&self) -> bool {
        self.covered() && (self.locked || !self.lock_available)
    }

    fn read_session(&mut self, idle: Duration, locked: bool, saver: Option<bool>) -> bool {
        let input = self.idle.is_some_and(|previous| idle < previous);
        self.idle = Some(idle);
        if self.locked && !locked {
            // Someone signed in: no screen saver runs behind the desktop.
            self.saver = false;
            self.saver_stale = true;
        }
        self.locked = locked;
        if let Some(saver) = saver {
            if !saver {
                self.saver_stale = false;
            }
            self.saver = saver && !self.saver_stale;
        }
        if input && !self.locked {
            // Input ends a screen saver that has no lock behind it, even if
            // its stop notification never comes.
            self.saver = false;
        }
        input
    }

    pub(crate) fn step(&mut self, event: Event) -> Vec<Action> {
        let mut input = false;
        let mut sampled_at = None;
        match event {
            Event::Config(config) => self.config = config,
            Event::Working(working) => {
                self.working = working;
                self.unreadable_since = None;
            }
            Event::Unreadable(at) => {
                let since = *self.unreadable_since.get_or_insert(at);
                if at.saturating_sub(since) >= UNREADABLE_GRACE {
                    self.working = false;
                }
            }
            Event::Saver(running) => {
                if running {
                    // A new screen saver, not a late reading of the old one.
                    self.saver_stale = false;
                }
                self.saver = running;
            }
            Event::Sample {
                at,
                idle,
                locked,
                saver,
            } => {
                input = self.read_session(idle, locked, saver);
                sampled_at = Some(at);
            }
            Event::Open => {
                if !self.locked {
                    // Whoever asked is at the desk, whatever a missed stop
                    // notification left behind.
                    self.saver = false;
                }
            }
            Event::Close | Event::Escape { .. } | Event::EscapeHandled(_) => {}
        }
        self.track_cover_without_work(sampled_at);
        let covered = self.covered();
        let sampled = matches!(event, Event::Sample { .. });
        if !covered || self.locked {
            // A lock request ends with the lock or with the screen saver.
            self.lock_request = LockRequest::None;
        }

        let mut actions = Vec::new();
        match self.shown {
            Shown::Interactive => {
                // It gives way to the screen saver and the lock screen, where
                // the cover decides, and otherwise closes only when told.
                if self.away() || self.told_to_close(&event) {
                    self.shown = Shown::Nothing;
                    self.escape = None;
                    actions.push(Action::HideDashboard);
                } else if matches!(event, Event::Open) {
                    // A window that failed to open gets another try; the
                    // ones already up stay as they are.
                    actions.push(Action::ShowInteractive);
                } else if let Event::Escape { at, label } = event {
                    self.escapes += 1;
                    self.escape = Some(PendingEscape {
                        serial: self.escapes,
                        at,
                    });
                    actions.push(Action::AskPage {
                        label,
                        serial: self.escapes,
                    });
                }
            }
            Shown::Live(_) if !self.may_show() => {
                self.shown = Shown::Nothing;
                actions.push(Action::HideDashboard);
            }
            Shown::Live(samples) if sampled => {
                // Input uncovers the lock screen, so its owner can sign in.
                let samples = samples.saturating_add(1);
                self.shown = Shown::Live(samples);
                if input && samples > LIVE_GRACE_SAMPLES {
                    self.shown = Shown::Nothing;
                    actions.push(Action::HideDashboard);
                }
            }
            Shown::Live(_) => {}
            Shown::Nothing if matches!(event, Event::Open) => {
                self.shown = Shown::Interactive;
                actions.push(Action::ShowInteractive);
            }
            Shown::Nothing => {
                let paused = self.idle.is_some_and(|idle| idle >= SHOW_AFTER);
                if paused && self.may_show() {
                    self.shown = Shown::Live(0);
                    actions.push(Action::ShowDashboard);
                } else if paused && covered && sampled {
                    // The screen saver runs and macOS has not locked yet:
                    // lock first, and show once the lock reads as landed.
                    self.ask_for_lock(&mut actions);
                }
            }
        }

        // Work keeps the system awake at the desk; a cover keeps it awake
        // for the dashboard even once the work is done.
        let awake = self.keeps_awake() || covered;
        if awake != self.awake {
            self.awake = awake;
            actions.push(if awake {
                Action::HoldAwake
            } else {
                Action::ReleaseAwake
            });
        }
        if covered != self.display {
            self.display = covered;
            actions.push(if covered {
                Action::HoldDisplay
            } else {
                Action::ReleaseDisplay
            });
        }
        if self.poll_interval().is_none() {
            self.idle = None;
        }
        actions
    }

    /// Whether the event closes an interactive dashboard. The page answers an
    /// Escape by stepping back or by closing; with no answer in time, or a
    /// second Escape before one, the dashboard closes: two Escapes close it
    /// from any screen, and a stopped page must not hold the displays.
    fn told_to_close(&mut self, event: &Event) -> bool {
        match event {
            Event::Close => true,
            Event::Escape { .. } => self.escape.is_some(),
            Event::EscapeHandled(serial) => {
                if self.escape.is_some_and(|asked| asked.serial == *serial) {
                    self.escape = None;
                }
                false
            }
            Event::Sample { at, .. } => self
                .escape
                .is_some_and(|asked| at.saturating_sub(asked.at) >= ESCAPE_GRACE),
            _ => false,
        }
    }

    /// Asks for the lock, again every `LOCK_WAIT_SAMPLES` readings that do
    /// not find it, up to `LOCK_ATTEMPTS` times. A lock that never lands is
    /// left to macOS, which locks on its own once its password delay ends;
    /// the dashboard waits for that, with the display kept on.
    fn ask_for_lock(&mut self, actions: &mut Vec<Action>) {
        self.lock_request = match self.lock_request {
            LockRequest::None => {
                actions.push(Action::LockScreen);
                LockRequest::Awaiting {
                    attempts: 1,
                    samples: 0,
                }
            }
            LockRequest::Awaiting { attempts, samples } => {
                let samples = samples.saturating_add(1);
                if samples < LOCK_WAIT_SAMPLES {
                    LockRequest::Awaiting { attempts, samples }
                } else if attempts < LOCK_ATTEMPTS {
                    actions.push(Action::LockScreen);
                    LockRequest::Awaiting {
                        attempts: attempts + 1,
                        samples: 0,
                    }
                } else {
                    LockRequest::GaveUp
                }
            }
            LockRequest::GaveUp => LockRequest::GaveUp,
        };
    }

    pub(crate) fn showing(&self) -> bool {
        self.shown != Shown::Nothing
    }

    pub(crate) fn interactive(&self) -> bool {
        self.shown == Shown::Interactive
    }

    /// When to read the session next; `None` while nothing could change.
    pub(crate) fn poll_interval(&self) -> Option<Duration> {
        if self.escape.is_some() {
            Some(ESCAPE_POLL)
        } else if self.showing() || matches!(self.lock_request, LockRequest::Awaiting { .. }) {
            Some(INPUT_POLL)
        } else if self.keeps_awake() || self.covered() {
            Some(IDLE_POLL)
        } else {
            None
        }
    }
}

#[cfg(test)]
#[path = "machine_tests.rs"]
mod tests;
