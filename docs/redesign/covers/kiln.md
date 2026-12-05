# Kiln: the scheduler makes room before a deadline

**Kind:** a grid whose items change state: tasks slide into their slots. **Copied from:** `LibraryScene` (a left region of rows, a plate on the right, a clear at the top of the loop, and the new item sliding from the plate into its slot). **Scene:** `scenes/DeferralScene.tsx`. Story approved in round 67.

## Mechanism

From the repository (`kiln`, `src/domain/scheduler/schedule.ts` and `types.ts`):

- `schedule(input)` places each plan's tasks, in module and task order, into days. Each day's capacity is `budgetOn(date)`: the weekday's minutes from `minutesPerWeekday`, or 0 on a blackout date.
- When a plan misses its deadline, `withDeferral` sends tasks to the backlog until the deadline is met: "optional tasks first, then recommended, latest in plan order first, never core". The number to defer is found by binary search.
- The output assigns each task a date or `'backlog'`.

| Part     | What it is                                                                      |
| -------- | ------------------------------------------------------------------------------- |
| TASKS    | the plate: the plan's task list, each row with its priority chip                |
| the week | four day rows; each row's track is that weekday's budget (Wednesday's is short) |
| DEADLINE | the line after Wednesday: the plan's work must land above it                    |
| BACKLOG  | the dashed tray under the week                                                  |

Priority is drawn, not labelled: core tasks are tint `80`, recommended ones light (`W40`), and optional ones dark (`W25`). Round 68 kept the core tasks the only tinted blocks, to bring the tint share inside the kit's range.

**Story (K-18):**

1. `schedule()` fills the days in order, Monday to Wednesday, each up to its weekday budget.
2. The last core task, still on the plate, won't fit before the deadline. Its slot shows past Wednesday's budget, and the DEADLINE lights amber.
3. `withDeferral` moves the optional task from Wednesday to the BACKLOG, and OPTIONAL appears beside it. The core task slides from the plate into the freed time, and the DEADLINE turns green. Core work is never deferred.

**Forms per hop (K-23):** placing is a text stand-in written left to right (each day's row fills with `scaleX`). The miss is a dashed slot in amber where the task would have to go. The deferral and the placement are the things themselves travelling: the optional block slides down to the tray, and the core block slides from the plate into its slot. The deadline's state changes in place, from amber to green.

**State changes (K-24):** rows fill from the left; the optional block moves on `x` and `y`; the core block moves on `x` and `y`; the plate's pending row is washed in the tint until its block leaves; the OPTIONAL label appears on its beat.

**Labels (4):** `TASKS`, `DEADLINE`, `BACKLOG`, `OPTIONAL` (appears on its beat). **Packets (0).** **Animated nodes (10):** three day fills, the optional block, the core block, the amber slot, the amber deadline, the green deadline, the pending row, the OPTIONAL label.

## Storyboard (6 s loop)

The loop opens on the finished week, as Library opens on the published chapter, so the Reduced still is the schedule after the deferral.

| Beat  | Loop fraction | What happens                                                                         |
| ----- | ------------- | ------------------------------------------------------------------------------------ |
| Rest  | 0             | the finished week: Wednesday holds both core tasks, the optional task is in the tray |
| Clear | 0.03–0.07     | the placed work and the deadline's state fade                                        |
| Fill  | 0.1–0.34      | Monday, Tuesday, then Wednesday fill (Wednesday with the optional task)              |
| Miss  | 0.38–0.44     | the plate's last core task lights; its slot shows past the budget; DEADLINE amber    |
| Defer | 0.56–0.66     | the optional block slides into the BACKLOG; OPTIONAL appears                         |
| Place | 0.64–0.74     | the core block slides from the plate into Wednesday                                  |
| Pass  | 0.76          | DEADLINE turns green                                                                 |
| Hold  | to the loop   | the finished week holds into the next loop's rest frame                              |
