# Changelog

## On preview (not live yet)

- Wood Door new look: softer wood with two upright plank lines and one knob. One door block is a small complete door; doors stacked on top of each other join into one tall door without the dark line between them (knob on the bottom part); an open door is a light frame through the whole doorway. Same blocks, same name, same saves, opens and closes the same way; every other block looks the same. Not live until the owner has seen the screenshots. (Owner, E4 a 24 Dec and E5 a 29 Dec; Approver, 25 Dec; feedback issue 5)
- Tests: new `tests/door-look.js` (25 checks). `tests/hook.js` also exposes `doorSide`, `TILE` and `DOOR_JOIN` (skipped for older builds).

## 29 Dec 2026: build 2026.12.29

Released by the Approver (Tuesday build). Rollback copy: the `stable` branch (the 22 Dec build 2026.12.22).

- Background music: a gentle, playful tune plays quietly on a loop once you open an isle. The Sound button turns it off and on with the other sounds (nothing new is saved), and it stops while the game is in the background. (Owner, 29 Dec, in chat)
- Short upright phones, more sizes: the 22 Dec layout (smaller map, tighter top, 44 px touch buttons) now also applies on touch screens held upright up to 430 px wide and 600 px high, up to 351 px wide and 636 px high, and up to 338 px wide and 664 px high. On those screens Help, Tell us and Sound (and on some sizes Isles, Torch, Guide and Go home) were under the touch buttons; now every menu button can be tapped. Sizes where every button already worked look exactly as before. Not fixed: on 320 px wide phones the guide card still cuts the 5 house-step titles, as before. Checked in phone emulation only, not on a real phone. (Approver, 25 Dec; dev review, follow-up to the owner-passed Shop note)
- The version label is 2026.12.29. (Owner, 14 Dec)
- Tests: new `tests/dec-29.js` (28 checks, touch and computer: the music, the version label, and that the widened phone rule covers every blocked size and leaves the sizes that work alone). `tests/hook.js` also exposes `music` and `MUS` to the tests, and skips them for older builds (otherwise `tests/phone-layout.js` could not compare with the live game). `tests/dec-22.js` now expects the widened rule (same strictness) and any build-date label from 2026.12.22 on. `tests/phone-layout.js` (run by hand, needs Playwright) checks the 6 new upright sizes, names "Tell us" as its own check, reports 320 x 621, and compares 17 unchanged sizes with the live game.

## 22 Dec 2026: build 2026.12.22

Released by the Approver (Tuesday build). Rollback copy: the `stable` branch (the 15 Dec build 2026.12.15).

- Short upright phones (up to 390 px wide and 600 px high, or up to 351 px wide and 620 px high, which is how many phones measure while the browser bars show): a smaller map (74 px), tighter spacing at the top (the version label sits beside the last menu row) and touch buttons 44 px high instead of 52 px, so the menu buttons (Shop, Help, Tell us, Sound and the rest) no longer lie under the touch buttons. Measured with the real fonts in phone emulation: every menu button can be tapped at 360 x 560, 375 x 553 and 390 x 580 with the guide on, opened, hidden and skipped, and the guide card covers nothing. Not met at 320 x 568: with the guide skipped all 10 menu buttons work (live game: 7 blocked), but with the guide on the card lies over the menu (over the version label, and for the house steps also Guide and Go home). Sizes outside the rule look exactly as before (13 checked, phones, tablet and computer). Fixed in our tests only, not yet on a real phone. (Approver, 18 Dec, changed; dev review)
- Help on touch screens: the map is "Top left, or above the block bar when you hold the phone sideways" (it moves there on sideways phones). Computer text unchanged. Two code comments no longer say the Wood Door cannot be placed. (Approver, 18 Dec; dev review)
- The version label is 2026.12.22. (Owner, 14 Dec)
- Tests: new `tests/dec-22.js` (14 checks, touch and computer: Help map line, version label, the short upright phone rule changes layout only, the comments). `tests/dec-15.js` now allows the one approved upright rule besides the two sideways rules (same strictness for the sideways rules). `tests/phone-layout.js` (run by hand, needs Playwright) now loads the real fonts from a local copy and says FAIL if it cannot, checks the 4 short upright sizes, the layout switch both ways with a finger on the joystick or Jump, that 13 other sizes look exactly like the live game, that 320 x 480 is no worse than the live game, and shows 568 x 270 as a KNOWN problem, not a pass.

## 15 Dec 2026: build 2026.12.15

Released by the Approver (Tuesday build). Rollback copy: the `stable` branch (the 14 Dec build 2026.12-w3).

- Phones held sideways: every menu button (Shop, Craft, Isles, Torch, Guide, Go home, Help and the rest) can be tapped again. The menu, hearts, coins and clock sit at the top left, the aura bar next to them, and a smaller map above the block bar. On the smallest phones (iPhone SE size) the joystick still lies over the map, as before. Upright phones, tablets and computers keep today's layout. (Owner, 14 Dec; owner-passed tester note)
- Phones: a compact Quick guide card that no longer covers the joystick, touch buttons, menu, map or block bar. Text is the same size as before. When the step text does not fit, the card shows only the title with a small arrow; tap it to read the full step, and tap anywhere to close it (that tap does nothing in the game). Hide and Skip guide are now at least 44 x 44 px. While it shows, the card lies over part of the aura bar. The house picture stays in Help. (Approver, 11 Dec, changed; dev review)
- Help on touch screens now says "Tap Use" instead of "Press E" in the Isle Folk and door lines, and "tap Use on them to pet them" instead of "click to pet them". Computer text is unchanged. (Approver, 11 Dec, changed; dev review)
- The version label is now the build date. (Owner, 14 Dec)
- Tests: new `tests/dec-15.js` (13 checks, touch and computer, including that Use really pets a creature). New `tests/phone-layout.js` (30 checks in a real browser at 5 phone sizes; run by hand, needs Playwright, not part of `run.sh`).

## 14 Dec 2026: build 2026.12-w3

Released by the Approver (early build on the owner's request). Rollback copy: the `stable` branch (the 8 Dec build 2026.12-w2).

- Wood Door, step 2 of 2: the Wood Door is now in the Blocks bag, next to Glass Rock, and you can place it. Put 2 on top of each other and one Use (E on a computer, Use on a phone) opens or closes both, just like the glass door. The Open Wood Door still cannot be placed; you get it by opening a door. No new block ids, saves unchanged, and the rollback copy (`stable`, build 2026.12-w1) already knows both Wood Door blocks. (Approver, 11 Dec; built early on the owner's request, 14 Dec; feedback issue 2, owner option b of 14 Nov)
- Tests: new `tests/dec-w3.js` (7 checks: in the bag, placing 2 stacked Wood Doors, one Use opens and closes both, a third block does not move, the Glass Rock door unchanged, no new ids). In `tests/dec-w1.js` the two step 1 checks ("cannot be placed yet", "not in the block bag") now say the Wood Door can be placed and is in the bag, and the Open Wood Door is neither. `tests/rollback.js` now also puts an Open Glass Door and an Open Wood Door in the round-trip save (both load in `stable` and back).

## 8 Dec 2026: build 2026.12-w2

Released by the Approver (Tuesday build). Rollback copy: the `stable` branch (the 1 Dec build 2026.12-w1).

- On touch screens, tips and messages now say "Tap Use" instead of "Press E" (there is no E key on a phone; the button is called Use). This covers the block tips under the hotbar (Glass Rock, chairs, Toy Shelf, Party Popper, Mini Popper, Dream Pod, Wood Door), the Blocks bag, and the messages after Use, such as "Move or tap Use to stand up". The words are swapped only when shown, so block ids, block definitions and saves are unchanged, and computer players see exactly the same text as before. (Approver, 4 Dec; dev review, related to feedback issue 2)
- Tests: new `tests/dec-w2.js` (21 checks, runs the game once as a touch screen and once as a computer). `tests/dec-w1.js` now checks the version in the "Tell us" message against the game's own version label instead of the fixed text 2026.12-w1 (same strictness). `tests/hook.js` also exposes `toast`, `selectSlot` and `keyTxt` to the tests.

## 1 Dec 2026: build 2026.12-w1

Released by the Approver (Tuesday build). Rollback copy: the `stable` branch (the 24 Nov build 2026.11-w4).

- Wood Door, step 1 of 2: the game now knows a Wood Door and an Open Wood Door (new block ids 65 and 66, at the end of the list). Nobody can place them yet, so nothing changes for players; a later release makes the door placeable once the rollback copy knows it. In the game's code it opens and closes as a 2-high pair with one press, like the glass door. The Glass Rock door works exactly as in build 2026.11-w4 (checked against that build). (Approver, 27 Nov, changed; feedback issue 2, owner option b of 14 Nov)
- Evening note: from 8 pm on the device's clock, once per evening, a short note says "It's getting late. Time to tuck Doggy and Mew into bed soon." It does not stop play, and waits if the stretch break is on screen. Only "shown today" is kept, on the device. (Approver, 27 Nov, under the owner's 20 Nov decision; owner backlog H2)
- Daily play total: the game counts today's play time on the device only (paused time does not count). At 60 minutes, once a day, it says "Great building today! Time for a real-world adventure." with Keep playing ready at once. It never shows on top of the stretch break. Only today's count is kept, under its own device key `aura-isles-day` (not in the world save, never sent); a new day replaces it, so no history builds up. (Approver, 27 Nov, on condition of today-only; owner backlog H3)
- "Tell us" no longer sends the device type (Touch screen or Computer). It now sends only the pick, the preset reason, the game version and the isle. (Approver, 27 Nov, part a of the device item; part b is with the owner as E3)
- Tests: new `tests/dec-w1.js` (34 checks for the items above, including the glass door compared case by case with build 2026.11-w4). `tests/guide.js` now expects no `device` field. The storage stand-in in `tests/rollback.js` keeps other device keys apart from the world save, so the round trip stays honest after 8 pm. `tests/pet-door.js` unchanged.

## 24 Nov 2026: build 2026.11-w4

Released by the Approver (Tuesday build). Rollback copy: the `stable` branch (the 17 Nov build 2026.11-w3).

- With a block in hand, Place now aims past every creature, not only Doggy and Mew, so a Puff-sheep standing in front no longer stops your block. If a wild creature stands right where the block would go, the game says "Something is in the way" and leaves it there. Use (E) still pets creatures. A pet that hops aside never lands in water or an Ember Pool; if there is no dry square, it stays and the game says so. (Approver, 20 Nov, changed; feedback issues 1 and 4)
- Help now says "Gloomies" instead of "zombies" in the two places it still did. (Approver, 20 Nov; feedback issue 3)
- Stretch break: after 30 minutes of play the game saves, pauses the whole world and shows a calm screen (your pet wants a stretch: look far away for 20 seconds, stand up, have some water). Keep playing unlocks after a 20-second countdown. If a Gloomy is within 10 blocks it waits for it, at most 2 more minutes. 5 minutes away from the game also counts as a break. The timer is kept in memory only; nothing new is saved. (Approver, 20 Nov, changed; owner backlog H1)
- Help has a "For grown-ups" section: under 2 hours of screen use a day outside schoolwork, short breaks for eyes and body, screen-free meals, no screens in the hour before bed, an hour of active play a day, outdoors when possible. Sources: Singapore MOH Grow Well SG press release (21 Jan 2025) and HealthHub "How parents can foster healthy screen use" for the 2-hour limit and the hour before bed; AAP (HealthyChildren.org "Helping kids thrive in a digital world", and the AAP policy statement summarised in AFP 2017) for screen-free meals, the hour before bed and an hour of physical activity. The backlog's "bigger screen at arm's length" line was left out because none of the sources says it, and the "every 30 minutes" figure is labelled as the game's own choice, not as advice. (Approver, 20 Nov, changed; owner backlog H4)
- A world holding a block this version does not know (from a newer build) now opens: the block shows as a plain "Mystery Block" that cannot be broken, replaced or blown up, and the save keeps its real id. The Mystery Block itself can never be placed or saved. (Approver, 20 Nov, changed; owner request R2)
- Tests: new `tests/w4.js` (25 checks for the items above) and two new checks in `tests/rollback.js` (unknown block load and re-save, twice).

## 17 Nov 2026: build 2026.11-w3

Released by the Approver (Tuesday build). Rollback copy: the `stable` branch (the 12 Nov build 2026.11-w2).

- If Doggy or Mew stands where you want to put a block, the pet hops to the square beside it and the block goes in. With a block in hand, Place aims past your pet; Use still pets it. If something else is in the way, or the pet has no room to move, the game says "Something is in the way" instead of doing nothing. (Approver, 13 Nov; feedback issue 1)
- A door made of 2 Glass Rock blocks, one on top of the other, now opens and closes with one press. Only the one block above or below moves with it. (Approver, 13 Nov; feedback issue 2)
- The test report now shows real check counts for every test file, and a new test covers the two changes above. (Approver, 13 Nov)

## 12 Nov 2026: build 2026.11-w2

Released by the owner. Rollback copy: the `stable` branch (the 10 Nov version).

- "Tell us" button: three picks and preset reasons, no typing, no name. (Owner decision, 10 Nov)
- Version label in the menu and in Help. (Approver, 10 Nov)
- Quick guide shortened from 20 steps to 8. The other 12 are in Help, under More tips. (Approver, 10 Nov)
- Look speed setting in Help: Slow, Normal, Fast. Saved on the device only. (Approver, 10 Nov)

## 10 Nov 2026

- Removed the analytics script from the live game. (Owner decision)

## 7 Nov 2026

- Wood Table and a 2 x 2 wooden Pet House. (Tester feedback)
- Glass is easier to see, and the block you point at has a clearer outline. (Tester feedback)
- First-person view again, easier turning, bigger Dream Pod. (Tester feedback)
