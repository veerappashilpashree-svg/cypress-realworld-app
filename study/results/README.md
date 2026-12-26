# Results of the official run

`per-test-results.csv` has one row per generated test (59 rows). It was copied from the "Study results" summary of GitHub Actions Study run 3 (run 51914654010, commit a0f8a70, 26 December 2026). Its totals match the summary: 2,122 runs, made of 1,442 on the bug-free app and 680 with planted bugs.

- `group`: A is story only, B is story plus accessibility snapshots.
- `attempt`: `first`, or `repaired` after one repair.
- `passed_*` and `runs_*`: runs passed and runs made. A test that failed its first 3 runs was stopped.
- `bugs_caught`: planted bugs that made a working test fail. Tests that did not work on the bug-free app were not run against the bugs.
