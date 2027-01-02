# Bed Sleep Score

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://github.com/hacs/default)
[![GitHub release](https://img.shields.io/github/v/release/artech-lab/ha-bed-sleep-score)](https://github.com/artech-lab/ha-bed-sleep-score/releases)
[![Downloads](https://img.shields.io/github/downloads/artech-lab/ha-bed-sleep-score/total)](https://github.com/artech-lab/ha-bed-sleep-score/releases)
[![Validate](https://github.com/artech-lab/ha-bed-sleep-score/actions/workflows/validate.yml/badge.svg)](https://github.com/artech-lab/ha-bed-sleep-score/actions/workflows/validate.yml)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue.svg)](LICENSE)

**English** | [Italiano](README.it.md)

A nightly **0–100 sleep quality score** from an accelerometer on your bed — for example an MPU6050
on an ESP32 running ESPHome. Pick the acceleration sensors, add the card: the integration does the
whole analysis. No helpers, no templates, no automations, no YAML.

Everything runs locally inside Home Assistant. The interface is available in English, Italian and German.

<img src="https://raw.githubusercontent.com/artech-lab/ha-bed-sleep-score/main/images/card.png" alt="The card with demo data, light and dark theme" width="760">

## How it works

```text
acceleration X, Y, Z  →  magnitude  →  rolling standard deviation ("agitation")
                      →  movement episodes  →  night counters  →  score at the end of the sleep window
```

One package contains every step:

- **Signal analysis** — the integration reads the raw acceleration axes, computes the magnitude and its
  2-minute standard deviation, and detects movement episodes with hysteresis.
- **Night tracking** — inside the sleep window it counts the movements, the clustered movements
  (a proxy for awakenings) and the longest undisturbed stretch. Counters survive restarts; a reset or a
  score missed while Home Assistant was down is recovered at startup.
- **Score** — five components anchored to published sleep research ([details](#the-score)).
- **Dashboard card** — served and loaded by the integration itself: no dashboard resource to add, and it
  is always the version that matches the integration.
- **Archive**: the last 400 scored nights, with the time, duration and strength of every movement.

## Requirements

- Home Assistant 2025.2 or newer.
- An accelerometer fixed to the bed frame (not the mattress) that reports its axes in m/s² about once
  per second. With ESPHome and an MPU6050 this is all you need:

```yaml
i2c:
  sda: GPIO21
  scl: GPIO22

sensor:
  - platform: mpu6050
    update_interval: 1s
    accel_x:
      name: "Bed accel X"
    accel_y:
      name: "Bed accel Y"
    accel_z:
      name: "Bed accel Z"
```

A single sensor that already holds the acceleration magnitude works too.

> These sensors change every second. To keep the database small, exclude them from the
> [recorder](https://www.home-assistant.io/integrations/recorder/#exclude): the integration only needs
> their live values.

## Installation

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=artech-lab&repository=ha-bed-sleep-score&category=integration)

1. Click the button above, or open HACS (*Marketplace* from Home Assistant 2026.11) and search for
   **Bed Sleep Score** (no custom repository needed: the integration is in the HACS default store).
2. Download it and restart Home Assistant.

Manual alternative: copy `custom_components/bed_sleep_score` into your `custom_components` folder and
restart.

## Setup

[![Open your Home Assistant instance and start setting up Bed Sleep Score.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=bed_sleep_score)

1. *Settings → Devices & services → Add integration → Bed Sleep Score*.

   | Field | Description |
   | --- | --- |
   | Name | Device name and prefix of the entity IDs (default `Sleep tracker`). |
   | Bed accelerometer sensors | The X, Y and Z acceleration sensors (or one magnitude sensor). |
   | Presence entity | Optional. The night is scored only when it is `home`/`on`, so an empty bed is not mistaken for a perfect night. |
   | Sleep window start / end | Default 00:00 → 08:00. Windows across midnight are supported. |

2. In a dashboard: *Add card → Bed Sleep Score*. The card finds its entities by itself.

   ```yaml
   type: custom:bed-sleep-score-card
   entity: sensor.sleep_tracker_score
   ```

The first score appears at the end of the first complete sleep window.

### Card options

| Option | Default | Description |
| --- | --- | --- |
| `entity` | — | **Required.** The sleep score sensor. |
| `layout` | `print` | `print`, the night on a clock, or `classic`, the card of the 1.x versions (deprecated). |
| `name` | "Sleep quality" (localized) | Card title. |
| `history_days` | `7` | Number of small prints, or days in the classic chart (3–14). |
| `show_breakdown` | `false` in print, `true` in classic | Per-component line of the score. |
| `show_window` | `true` | Monitoring hours; in print also the moon and the sun to drag. |
| `show_history` | `true` | Row of small prints, or the classic chart with the 7-day average. |

Every option is in the visual editor. More in [`examples/`](examples).

### Reading the print

The night lies on a clock as a fingerprint. The rings fill the slice between two hands, the moon at the
start of the monitoring and the sun at its end.

- **Smooth rings**: you were still. **A dent**: you moved, at the hour the clock shows there.
- **An orange ball** rests in each dent. The stronger the movement, the bigger the ball and the deeper the
  dent. Movements less than 15 minutes apart bend the
  rings even more.
- **The number** in the centre is the score: the print is indigo from 60 up, orange below.
- Below: the longest time without moving, the movements and those close together. Tap one, or the clock, to
  open its entity.
- **The small prints** are the last days. Tap one to see that night; a grey circle is a day without a night.

Rings that are not solid mean that the hours of that night and the current hours differ: **dots** are hours
that were not monitored, **faded** rings are hours monitored then and now outside the window.

### Changing the monitoring hours

Drag the moon or the sun, in steps of 5 minutes, or tap the pencil and type the exact minute. Nothing is
written until you press **Save**. The two hands also work with the keyboard: arrows for 5 minutes, Page Up
and Page Down for an hour, Esc to cancel.

- By dragging, a night lasts from 1 to 11 hours. For a longer window use the two fields: the clock then turns
  to 24 hours and the hands reach 23 hours.
- During a night the change applies right away. An end moved to before now closes the night and scores it; a
  start moved to before now, outside a night, begins a new one.
- The card always shows 24-hour times, in the time zone of Home Assistant. The two time fields are drawn by
  your browser or phone and follow its own format.

### The archive of the nights

The prints come from an archive kept by the integration in its own storage file. It starts with version
2.0.0: **of the nights before that only the score is left**, and their print is drawn with dots. The same
goes for scores imported with `set_score`. Removing the integration deletes the archive.

### The classic layout (deprecated)

**The classic layout is deprecated**: it still works, but it will be removed in a future version.

Version 2.0.0 changes the default look of the card. To go back to the previous one, choose *Layout: Classic
(deprecated)* in the visual editor or set:

```yaml
type: custom:bed-sleep-score-card
entity: sensor.sleep_tracker_score
layout: classic
```

<img src="https://raw.githubusercontent.com/artech-lab/ha-bed-sleep-score/main/images/card-classic.png" alt="The classic layout with demo data, light and dark theme" width="760">

## Languages

The card and the integration follow the language of Home Assistant: English, Italian and German are included,
any other language falls back to English. Corrections from native speakers are welcome, above all for German.

To add a language, copy the `en` block of `STRINGS` in
[`bed-sleep-score-card.js`](custom_components/bed_sleep_score/frontend/bed-sleep-score-card.js) and
[`en.json`](custom_components/bed_sleep_score/translations/en.json), translate the texts and open a pull
request. Write accented letters as they are, the files are UTF-8: the tests check that every key and
placeholder is present.

## Entities

Entity IDs are always in English (shown here with the default name); displayed names follow the
language of Home Assistant.

| Entity | Description |
| --- | --- |
| `sensor.sleep_tracker_score` | Score of the last night. Attributes: `night_of`, `components`, `continuity_minutes`, `movements`, `clustered_movements`, `net_agitation`, `peak_agitation`, `samples`, `neutral_signal` (`imported` instead of the breakdown after `set_score`). |
| `sensor.sleep_tracker_score_7_day_average` | Exponential moving average of the score (≈ 7 days). |
| `sensor.sleep_tracker_movements` | Movement episodes of the night. |
| `sensor.sleep_tracker_clustered_movements` | Movements less than 15 minutes after the previous one. |
| `sensor.sleep_tracker_longest_undisturbed_sleep` | Longest stretch without movements, in minutes. |
| `binary_sensor.sleep_tracker_window_active` | `on` inside the sleep window. |
| `binary_sensor.sleep_tracker_movement` | `on` while the bed is moving. |
| `time.sleep_tracker_window_start`, `time.sleep_tracker_window_end` | The sleep window. |
| `sensor.sleep_tracker_agitation` | Diagnostic, disabled by default: the analysed signal, for tuning. |

The night counters restart at the beginning of the window and keep last night's values during the day.
Use them freely in automations, for example to dim the lights when the score is low.

## Migrating from another setup

After the installation the score stays `unknown` until the end of the first window and the 7-day
average starts from scratch. To carry over the values of your previous setup, call the
`bed_sleep_score.set_score` action once (*Developer tools → Actions*):

```yaml
action: bed_sleep_score.set_score
data:
  config_entry_id: 0123456789abcdef0123456789abcdef  # pick the tracker in the UI editor
  score: 82
  average: 78.5        # optional, 0-100
  night_of: "2026-11-14" # optional, default today
```

The imported score has no breakdown, so the card hides its detail line. The values survive restarts,
and the next window is scored as usual, even on the same day.

## The score

| Component | Points | Measure | Full points | Zero points |
| --- | --- | --- | --- | --- |
| Continuity | 30 | Longest undisturbed stretch, window edges included | ≥ 120 min | ≤ 30 min |
| Movements | 25 | Movement episodes | ≤ 8 | ≥ 20 |
| Wake-ups | 20 | Clustered movements (the first of the night excluded) | ≤ 2 | ≥ 8 |
| Calm | 15 | Net agitation: mean − minimum of the signal | ≤ 0.008 | ≥ 0.020 |
| Intensity | 10 | Peak agitation, log scale | ≤ 0.3 | ≥ 3.0 |

Components are linear between their anchors. If too little signal was collected, calm and intensity
count half and `neutral_signal` is `true`.

- **Continuity** — 120 minutes is about one complete sleep cycle (90–110 min).
- **Movements** — video studies count 12–20 posture changes per night in healthy sleepers and about
  twice as many in poor sleepers [2]; a bed accelerometer only sees the larger ones.
- **Wake-ups** — an awakening produces a burst of movements, a posture change is isolated. The National
  Sleep Foundation rates ≤ 1 awakening longer than 5 minutes as good sleep and ≥ 4 as poor [1].
- **Calm** — mean minus minimum ignores constant offsets such as a fan or the sensor noise.
- **Intensity** — movement intensity during sleep correlates with autonomic activation [3].

> A comfort and habit indicator, not a medical device: it measures the agitation of the bed inside a
> time window, not sleep stages or time asleep.

### Tuning

There is one setting, in *Settings → Devices & services → Bed Sleep Score → Configure*: the **movement
threshold** (default 0.102 m/s²), the agitation above which a movement starts. The calm and intensity
scales follow it proportionally, so it is the only value to adapt to a different sensor or bed.

Enable the diagnostic `Agitation` sensor for a couple of nights: set the threshold clearly above its
quiet level and below the spikes you see when turning over. Lower it if movements are missed, raise it
if too many are counted.

## Troubleshooting

- **The card is not in the card picker** — reload the browser page once after installing or updating.
- **The card shows only scores, with dotted prints**: restart Home Assistant after the update, then reload the
  page. Nights before version 2.0.0 stay like this.
- **A night has no score**: if Home Assistant was off for the whole window, nothing was recorded and the night
  is skipped.
- **The score is `unknown`** — it is calculated at the end of the first complete window; with a presence
  entity, that entity must be `home`/`on` at that time. To start from known values, see
  [Migrating from another setup](#migrating-from-another-setup).
- **Nothing is detected right after a restart** — for 3 minutes after Home Assistant starts, or after
  an axis comes back from `unavailable`, the readings are ignored while the sensor settles.
- **Something else** — attach the diagnostics (*device page → ⋮ → Download diagnostics*) to a
  [new issue](https://github.com/artech-lab/ha-bed-sleep-score/issues).

## Contributing

```bash
python -m venv .venv && . .venv/bin/activate && pip install -r requirements_test.txt
scripts/check.sh
```

The version lives only in `manifest.json`; pushing a new one to `main` publishes the release once the
checks pass. The code lives in `custom_components/bed_sleep_score/`; all the logic is in `scoring.py` and
`tracker.py`.

## References

1. Ohayon M. et al. *National Sleep Foundation's sleep quality recommendations: first report.*
   Sleep Health, 2017. [doi:10.1016/j.sleh.2016.11.006](https://doi.org/10.1016/j.sleh.2016.11.006)
2. Cary D. et al. *Examining relationships between sleep posture, waking spinal symptoms and quality of
   sleep: a cross sectional study.* PLOS ONE, 2021.
   [doi:10.1371/journal.pone.0260582](https://doi.org/10.1371/journal.pone.0260582)
3. Sicbaldi M. et al. *Mapping the physiological landscape of body movements during nocturnal sleep and
   wakefulness and their cardiovascular correlates with a wearable multi-sensor array.* Scientific
   Reports, 2025. [doi:10.1038/s41598-025-29723-7](https://doi.org/10.1038/s41598-025-29723-7)

## License

Copyright © 2026 The ha-bed-sleep-score contributors. Released under the
[GNU General Public License v3.0 or later](LICENSE).
