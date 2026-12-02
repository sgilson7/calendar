# Glossary

The source of truth for what each word in this tool means. Strings, tests, the plan and the README use a term in the sense given here. The page shows a definition when a reader hovers the term.

Write each entry as a `### Term` heading, then one or two plain sentences, then an optional `Not:` line listing words that must not be used for it. A number a rule decides is a `{placeholder}` the core fills, so the glossary cannot disagree with the rules. Keep entries in alphabetical order. `crates/core/tests/copy.rs` checks the format, the placeholders and the `Not:` words; `TONE.md` governs the prose.

<!--
An example entry. It sits inside this comment, so it does not count.

### Spout

Where slush comes out. Each line has up to {line.spouts} spouts.

Not: tap, dispenser, nozzle
-->

### App calendar

The one Google calendar this app makes for itself and the only one it changes. Your events are written there; every other calendar is read only.

Not: shared calendar, main calendar

### Device

A phone or browser with reminders turned on. The calendar keeps its push address so the Mac can send it reminders, and you can forget it from the Reminders screen.

Not: endpoint, subscriber

### Event

Something on a day, at a time or all day, which can repeat. Your own events go to the app calendar; events read from Google show their calendar's name.

Not: appointment, meeting

### Goal

How many times a day a tracker aims for, shown as a count against it ("three of eight").

Not: target, quota

### Log

One tap on a tracker, kept with its date and minute. The Log screen holds the trackers' buttons and today's logs, and the last log can be undone.

Not: entry, record

### Reminder

A notification the Mac sends to every device with reminders on: before an event starts, or at a chosen minute for an open to-do or a tracker short of its goal. Each one is sent once, and one missed by more than {remind.late} minutes is dropped.

Not: alert, alarm, ping
### Read calendar

A Google calendar you picked on the Google screen for the app to read. Its events show on your days with its name, and the app never changes it.

Not: subscribed calendar, imported calendar

### Sync

The Mac asking Google what changed in your read calendars and the app calendar, and sending your events to the app calendar. It runs every {sync.minutes} minutes while the Mac is awake, and when you tap Sync now.

Not: refresh, import

### Template

A named button on the Add screen that fills in a title and how long it lasts, so adding needs no typing.

Not: preset, shortcut

### To-do

A thing to do on a day, ticked when done. An unticked to-do moves forward to today; it stays in the app and doesn't go to Google.

Not: task, chore

### Tracker

Something you count by tapping, such as water or a walk. Each day's count is worked out from its logs.

Not: habit, counter
