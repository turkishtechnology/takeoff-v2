---
title: Aviation screens
description:
  How operational screens show status, delays, times, codes and alerts, so staff
  can spot a problem quickly.
sidebar_label: Aviation screens
---

# Aviation screens

These rules are for screens used by operations staff, such as dispatch, crew
control and ground handling. The blocks follow them. If your operation has its
own rules, those come first.

## Make problems stand out

- A normal flight looks calm. Use strong colour only where someone has to act.
- Never show a status by colour alone. Add text, an icon or a shape.
- Keep what drives the decision visible without a hover, a click or a scroll.
- Operations staff compare many flights at once. Keep screens dense, and use
  alignment and grouping to keep them readable.
- Control rooms are often dark. Check the dark theme first.

## Status colours

| Meaning                                   | Token family                   |
| ----------------------------------------- | ------------------------------ |
| On time, within limits, completed         | `--states-success-*`           |
| Delayed, close to a limit                 | `--states-warning-*`           |
| Cancelled, over a limit, needs action now | `--states-danger-*`            |
| In progress, for information              | `--states-info-*`              |
| Checked by a second person                | `--states-verified-*`          |
| Diverted or rerouted                      | `--purple-*`                   |
| Not started or inactive                   | Neutral text and border tokens |

On a [Badge](/docs/components/badge), [Sign](/docs/components/sign) or
[Alert](/docs/components/alert), choose the matching `variant` instead of using
the token directly.

## Delays

| Delay              | Show             |
| ------------------ | ---------------- |
| Under 15 minutes   | On time, green   |
| 15 to 59 minutes   | `DLY +35`, amber |
| 60 minutes or more | `DLY +75`, red   |

Always show the difference in minutes, not only the word "Delayed". These limits
are the defaults in the blocks for flight departure and arrival; change them to
match your operation. Ground tasks and connections need shorter limits of their
own, because a delay of a few minutes already matters there.

## Times

- Use the 24-hour clock, never AM and PM.
- Name the time zone once, in the column or group header: `STD · UTC`.
- When one view mixes zones, mark every value: `14:30Z`, `14:30 LT IST`.
- When a time falls on another day, show the difference: `01:20 +1`.
- Mark an estimate that stands among actual times: `est. 09:20`.
- Write durations as `2h 15m`.
- Use tabular figures (`font-variant-numeric: tabular-nums`), so digits line up.

| Code     | Meaning                         |
| -------- | ------------------------------- |
| STD, STA | Scheduled departure and arrival |
| ETD, ETA | Estimated departure and arrival |
| ATD, ATA | Actual departure and arrival    |
| OUT, OFF | Left the gate, took off         |
| ON, IN   | Landed, reached the gate        |

## Codes and units

- **Airports**: ICAO codes (`LTFM`) for operations staff, IATA codes (`IST`) for
  passengers. Keep the full name one hover or tap away.
- **Flight number**: no hyphen or space, `ZZ204`.
- **Registration**: with the hyphen, `XX-ABC`.
- **Callsign**: next to the flight number and less prominent, only where staff
  talk to air traffic control.
- **Units**: always written out, such as `kg`, `ft`, `NM` and `kt`.

## Alerts

| Level       | When                                                 | Behaviour                                   |
| ----------- | ---------------------------------------------------- | ------------------------------------------- |
| Critical    | Someone must act now, such as a missing crew member  | Stays in view until someone acknowledges it |
| Warning     | Needs attention soon, such as a duty limit coming up | Stays in the alert list                     |
| Information | Good to know, such as a gate change                  | Leaves the list once read                   |

Show who acknowledged a critical alert and when. Do not let people snooze it.

## Old and missing data

An old position that looks current is worse than no position. Keep these states
apart:

| State       | What to show                                                      |
| ----------- | ----------------------------------------------------------------- |
| Loading     | [Skeleton](/docs/components/skeleton) in the shape of the content |
| Out of date | The last value, muted, with its age                               |
| Offline     | A notice with the time of the last update                         |
| Failed      | [Alert](/docs/components/alert) with a way to try again           |

Put the time of the last update next to the data it describes.

## Critical actions

For actions such as releasing a flight, ask in a
[Dialog](/docs/components/dialog) that names the flight and the consequence. If
a second person has to approve, show that the action is waiting, and record both
names and times.
