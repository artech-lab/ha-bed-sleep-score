# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [2.1.0] - 2027-01-02

### Changed

- In the `print` layout the movements bend the rings more, down to the innermost ones. Those less than 15
  minutes apart bend them even more, so restless moments stand out.

### Deprecated

- The `classic` layout: it still works, but it will be removed in a future version. The visual editor marks it
  as deprecated and the card writes a warning in the browser console.

### Removed

- The button that relived the night in the `print` layout.

## [2.0.0] - 2026-12-29

**The default look of the card changes.** To keep the previous one, choose *Layout: Classic* in the visual
editor or add `layout: classic` to the card. Entities, scores and settings do not change.

### Added

- New `print` layout of the card, now the default: the night is a fingerprint on a clock. The rings bend at
  the hour of each movement, and a button relives the night in 9 seconds.
- Monitoring hours on the clock: drag the moon and the sun, or type the exact minute, then save.
- A row of small prints, one per day: tap one to see that night.
- Archive of the last 400 scored nights, with the start, duration and strength of every movement, and the
  websocket command `bed_sleep_score/nights`. Nights before this version only have their score.
- `layout` option, also in the visual editor.
- German translation of the card and of the integration.
- Italian README.

### Changed

- `show_breakdown` is off by default in the `print` layout. Cards edited with the visual editor of a 1.x
  version have it written as `true`, so they keep showing the breakdown.
- New monitoring hours also apply to a night in progress: an end moved to before now closes and scores the
  night, a start moved to before now begins a new one.
- The visual editor writes only the options you change.
- Removing the integration also deletes its stored data.
- Each release has the integration attached as a zip, which HACS installs.

### Fixed

- A night during which Home Assistant was off is no longer scored with the movements of the previous one.
- Setting up the integration within three hours after the end of the window no longer creates an invented
  score.
- Restarting during a night whose start had been moved later no longer resets its counters.

## [1.1.0] - 2026-11-15

### Added

- `bed_sleep_score.set_score` action: sets the last score and, optionally, the 7-day average, to carry
  them over from another setup. The values persist across restarts; the imported score has no
  breakdown (`imported: true`) and the next window is scored as usual, even on the same day.
- Diagnostics report whether the tracker is settling (`settling`, `settling_until`).

### Fixed

- A spurious movement, and a distorted calm and intensity, after Home Assistant starts or the
  accelerometer comes back from `unavailable`/`unknown`: the readings are now ignored for 3 minutes
  (one standard-deviation window plus a margin) while the sensor settles.

### Changed

- Manifest: declare the `health_wellbeing` integration category.
- CI: `actions/setup-python` v7 (Node 24).

## [1.0.0] - 2026-11-15

First public release.

- Built-in analysis of the bed accelerometer: acceleration magnitude, rolling standard deviation and
  movement detection with hysteresis. No helpers, templates or automations are needed.
- Nightly 0-100 sleep score (formula v3: continuity, movements, wake-ups, calm, intensity) and
  7-day average.
- Editable sleep window, optional presence condition, recovery after restarts.
- Bundled `bed-sleep-score-card` dashboard card, loaded automatically, with a visual editor.
- English and Italian.
