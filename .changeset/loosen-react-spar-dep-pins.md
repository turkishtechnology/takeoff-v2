---
'@takeoff-ui/react-spar': patch
---

Loosen exact dependency pins on `react-day-picker`, `libphonenumber-js` and `@tanstack/react-table` to caret ranges, so consumers can dedupe these with their own versions and receive compatible patch/minor updates.
