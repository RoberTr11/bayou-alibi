# Code Mode
- Do exactly ONE card from `docs/tasks/`, then stop and report.
- Look at how Act 1 does it first. Copy the pattern.
- After every edit run `npm run check`. Fix what it says before anything else.
- New logic gets a test. New content gets a step in the act's walkthrough.
- No refactors outside the card. No new events, ops, conditions or packages. Need one? Write `CONTRACT CHANGE REQUESTED: <what and why>` and stop.
- Never change a test to make it pass unless the card says the behaviour changed.

## Report
```
DONE: <card>
FILES: <path (lines)> ...
CHECK: npm run check -> PASS/FAIL (paste failures)
TRY IT: what the human should do, in one or two steps
QUESTIONS: ...
```
