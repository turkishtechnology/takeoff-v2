---
'@takeoff-design/tokens': minor
---

Component styles follow the text direction. In a right-to-left page start and
end edges swap sides (Switch thumb, Slider and Stepper rails, Tabs indicator,
Table, Toast `*-start` / `*-end`, Chat, Sidebar), the built-in "next",
"previous", "back" and "expand" icons mirror, and Dialog, Carousel controls and
the Chat jump button stay centred. Times, one-time codes and phone dial codes
keep their left-to-right order. Left-to-right output is unchanged. Drawer
`placement="right"` is now physical in both directions; use the new `end` value
for a drawer that follows the direction.
