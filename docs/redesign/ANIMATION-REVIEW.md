# Animation review (round 4, 2026-12-01)

Why: round 3's intro shipped with a bolt that left from the wrong point, a
wave that wasn't a wave, and a cling that held nothing. I had checked one
still frame mid-cast and a 600 ms contact sheet at thumbnail size: neither
can show a sprite's scale, where an effect starts, or whether a gesture
reads. A new or changed animation is done only after all of these:

1. **Sprite audit** (`python tools/review/sprite_audit.py . <out>`): every
   clip frame by frame at 4x in play order, with holds, frame-to-frame
   overlap and the code's anchor points (hand, seat, anchor) marked. Look at
   every sheet. Size: put the new pose beside the master and the other
   hosts (the lineup); a pose drawn at another scale is redone, not shipped.
   Hood width is no measure (a raised arm inflates it); compare by eye.
2. **Timing**: a loop's holds read as continuous motion (no hold over
   ~200 ms inside an action; pauses only between actions); a swing has a
   recovery frame, never up-down only.
3. **In place, frame by frame** (`node tools/review/intro_frames.cjs <url>
   <out> [w h]` for the intro; the same 8x slowed clock for anything
   timed): every 50 ms of the animation's own time at full resolution,
   cropped to where it happens. Check each effect starts where the drawing
   says it does (the bolt from the hand), each gesture reads as itself, and
   the before/after states join.
4. **Widths**: at least 1280, 1920 and 400 (phones take another layout).
5. **Smoothness**: compositor frames while scrolling at 1.5x
   (`cast15.cjs`), and long-animation-frame attribution (`loaf.cjs`) when
   anything regresses.
