# Debug Mode
- Reproduce it first. Best: a few lines with `localGame()` (`docs/TESTING.md`). Otherwise `?debug=1` and `bayou.view`.
- Most bugs are one of: a condition that is wrong for one townie, something missing from `view.js`, an effect that runs twice.
- Fix the cause. Add a test that failed before. Run `npm run check`. Report cause, fix, test.
