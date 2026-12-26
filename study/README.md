# Study materials

Does page context make LLM-generated Playwright tests more reliable? A controlled study of flakiness and fault detection.

- `app-rename.patch`: turns the Cypress Real World App (commit ac05698, MIT licence) into the renamed study app, Pocketly.
- `network-delay.patch`: optional random delay of 100 to 1500 ms on each API response.
- `bugs/`: the 20 planted bugs, one per story, locked on 25 December 2026 before the main study tests were read.
- `tests/first/`: first-attempt tests, unchanged. A is story only, B adds page snapshots.
- `tests/repaired/`: tests after one repair that used only the error message.
- `prompts.json`, `repair-prompts.json`: the exact prompts.
- `working-tests.txt`: tests that worked on the app without bugs in preliminary runs. Only these run against the bugs.
- `setup.sh`, `run-*.sh`, `report.py`: run the study and build the tables.
