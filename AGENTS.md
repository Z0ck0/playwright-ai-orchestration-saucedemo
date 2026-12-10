# Rules for AI agents in this repo

Read by Claude Code (via `CLAUDE.md`), Cursor, Codex and any agent that follows `AGENTS.md`.

## Where things live
- `requirements/`: what the product should do, numbered rules. Written by people.
- `knowledge/contracts/`: the rules as testable rows with stable ids. The source of truth for tests.
- `src/domain/`: pure functions for expected values (catalogue, pricing). No Playwright imports.
- `src/pages/`: page objects. Locators and user actions only, no assertions.
- `src/fixtures/test.ts`: import `test`, `expect` and `customer` from here, never from `@playwright/test`.
- `pipelines/`: the step-by-step instructions behind each slash command.

## Pipelines
| Command | Instructions |
|---|---|
| `/ai-requirements-to-contract <requirements file>` | `pipelines/requirements-to-contract.md` |
| `/ai-contract-to-tests <contract file>` | `pipelines/contract-to-tests.md` |

Each pipeline ends with a Proposal and waits for a human. Never skip the Proposal.

## Tests
- Every test proves one contract row and carries its id as a tag: `{ tag: '@CHK-T01' }`.
- Locators: `getByTestId()` (mapped to `data-test`), then `getByRole()`. No XPath, no CSS chains.
- Web-first assertions only. No `waitForTimeout`.
- Expected numbers come from `src/domain/`, not from literals.
- Never weaken an assertion to turn a test green. A red test may be a real bug: report it.

## Done means
`npx tsc --noEmit`, `npm run gate:1` and the new tests all pass.
