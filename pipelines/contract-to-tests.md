# Pipeline: contract → tests

**Input:** one contract in `knowledge/contracts/`.
**Output:** tests in `tests/<area>.spec.ts`, each tagged with the contract row id it proves.
**Gate:** `npm run gate:1` must pass before the work is handed back.

## Steps

1. Run `npm run gate:1` and read `reports/gate-1.md`. The "Missing tests" list is the work queue. Do not write tests for rows that are already covered.
2. For each missing row, write one test:
   - Tag it: `test('<what the user sees>', { tag: '@<ROW-ID>' }, async (...) => { ... })`.
   - **Transitions:** set up the `from` state, do the `action`, assert the `to` state and the `expect` text.
   - **Boundaries and examples:** do not write one test per row by hand. Loop over `contract.boundaries` / `contract.examples` so a new row in the YAML gets a test automatically.
   - Expected numbers come from `src/domain/` (for example `expectedSummary`). Never type a total into a test.
3. Follow `AGENTS.md` for locators, fixtures and waits.
4. Run `npx tsc --noEmit`, then `npx playwright test --grep @<ROW-ID>` for each new test.
5. Run `npm run gate:1` again. It must print PASS.

## Proposal (show this, then wait)

```
Proposal · contract → tests · <area>
Scope: <one sentence>
Tests added:  <ids>
Gate 1:       <PASS | BLOCKED, with the missing ids>
Failing runs: <ids and one-line reason>   (omit if none)
Approve? (yes / edit / no)
```

A failing test can be a real bug. Do not weaken an assertion to make it pass; report it under "Failing runs".
