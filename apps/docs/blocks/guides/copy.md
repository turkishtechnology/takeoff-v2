---
title: Writing interface text
description:
  How to word alerts, buttons, statuses, empty states and errors on operational
  screens, in English and Turkish.
sidebar_label: Interface text
---

# Writing interface text

Text on an operational screen helps someone decide what to do next. Name the
flight, say what happened, then say what to do.

| Instead of     | Write                                                   |
| -------------- | ------------------------------------------------------- |
| Flight delayed | ZZ204 departs at 15:05, 35 minutes late: ATC slot       |
| Error          | Couldn’t save the fuel figure. The connection was lost. |
| OK             | Release flight                                          |

## Alerts

Start with the flight or aircraft, then what happened, then what to do.

| Level       | Example                                                              | Button           |
| ----------- | -------------------------------------------------------------------- | ---------------- |
| Critical    | ZZ204 has no captain. 3 standby pilots are available.                | Assign crew      |
| Warning     | ZZ512 is delayed by 45 minutes. 12 passengers may miss a connection. | View connections |
| Information | ZZ318 moved from gate C4 to C7.                                      | None             |

- Do not use "Error" or "Warning" as the message.
- Do not use exclamation marks. The colour and the position show the urgency.

## Buttons

- Use a verb and a noun: "Assign crew", "Swap aircraft".
- Name what a destructive action affects: "Cancel flight ZZ204".
- In a confirmation, repeat the action and offer "Go back". Avoid "OK", "Yes"
  and "No", and avoid "Cancel" next to an action that cancels a flight.

## Statuses

Use one word for one status on every screen.

| Code  | Label              | Use it when                                      |
| ----- | ------------------ | ------------------------------------------------ |
| `SCH` | Scheduled          | The flight is planned and nothing changed        |
| `BRD` | Boarding           | Boarding is in progress                          |
| `DEP` | Departed           | The flight is in the air                         |
| `ARR` | Arrived            | The flight is on the ground at its destination   |
| `DLY` | Delayed            | The delay is 15 minutes or more; add the minutes |
| `CNL` | Cancelled          | The flight will not operate                      |
| `DVT` | Diverted           | The destination changed during the flight        |
| `RTN` | Return             | The flight is going back to its origin           |
| `AOG` | Aircraft on ground | The aircraft cannot fly until it is repaired     |

## Empty states

Say what is missing and what to do next:

- "No active alerts. Monitoring 47 flights."
- "No flights match ZZ9. Try a flight number, a route or a registration."

## Errors

Say what went wrong, why, and how to fix it. If the user’s entry is safe, say
so: "Couldn’t save the fuel figure. The connection was lost. Your entry is
kept."

## Capital letters

Write in sentence case. Use capitals only for codes, such as `IST` and `DLY`,
and for the titles of critical alerts if your operation expects it.

## Turkish

- Keep aviation codes in English: `NOTAM`, `ETD`, `DLY`.
- Translate actions: "Release flight" becomes "Uçuşu serbest bırak".
- Address the user with "siz".
- Change case with the Turkish locale, or "iptal" turns into "IPTAL" instead of
  "İPTAL": `text.toLocaleUpperCase('tr')`. In CSS, `text-transform` needs
  `lang="tr"` on the element or the page.
