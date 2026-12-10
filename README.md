# AI-orchestrated test authoring with Playwright · saucedemo

[![CI](https://github.com/Z0ck0/playwright-ai-orchestration-saucedemo/actions/workflows/ci.yml/badge.svg)](https://github.com/Z0ck0/playwright-ai-orchestration-saucedemo/actions/workflows/ci.yml)

A small, public version of how I let AI agents write Playwright tests without losing control of what gets tested. The app under test is [saucedemo.com](https://www.saucedemo.com).

The idea: agents are good at writing test code and bad at noticing what they skipped. So requirements become **contracts** with numbered rows, every test is tagged with the row it proves, and a **deterministic gate** blocks the pipeline when a row has no test.

```
requirements/*.md ──/ai-requirements-to-contract──▶ knowledge/contracts/*.yaml
                          (Proposal → human)                 │
                                                             ▼
tests/*.spec.ts ◀──────/ai-contract-to-tests─────── Gate 1 work queue
        │                (Proposal → human)
        ▼
  Gate 1 (script) ── PASS ──▶ Playwright run in CI
        └─ BLOCKED: lists the missing rows
```

## The three pieces

### 1. Contracts and a domain model
`knowledge/contracts/*.contract.yaml` turns each numbered rule from `requirements/` into rows with stable ids:

| Kind | Id | Example |
|---|---|---|
| Transition | `CHK-T03` | Overview → Cancel → product list, cart unchanged |
| Boundary | `CHK-B02` | empty last name blocks the step with "Last Name is required" |
| Worked example | `CHK-E03` | four items: item total, 8 % tax and total must match |

Expected numbers are never typed into tests. `src/domain/pricing.ts` computes them, so a contract example is just a basket.

### 2. Gate 1: contract coverage, rendered by a script
`npm run gate:1` lists the suite with Playwright, reads the `@ROW-ID` tags and compares them with the contracts. It fails when a row has no test or a test points at a row that does not exist. The report is produced by code, not by the agent, so it looks the same every time and shows only the sections that apply:

```
## Gate 1 · Contract coverage
Scope: every transition, boundary and worked example in knowledge/contracts
must have at least one test tagged with its id, so generated tests cannot skip a rule.
Result: ✅ PASS · 17/17 rows covered

| Contract             | Transitions | Boundaries | Examples | Covered |
| CART · Shopping cart | 6           | 0          | 1        | 7/7     |
| CHK · Checkout       | 4           | 3          | 3        | 10/10   |
```

When something is missing it says exactly what:

```
Result: ❌ BLOCKED · 16/18 rows covered
### Missing tests
- CART-T07 (transition) has-items → has-items: sign out and back in
### Tags with no contract row
- @CART-T99: cart.spec.ts › adding another product increases the badge
```

CI runs the gate before the browsers start and adds the report to the job summary.

### 3. One pipeline, any IDE
The pipeline steps live once, in `pipelines/`. Claude Code (`.claude/commands/`) and Cursor (`.cursor/commands/`) only point to them, and `AGENTS.md` holds the shared rules. Switching tools does not mean rewriting the workflow.

| Command | What it does |
|---|---|
| `/ai-requirements-to-contract requirements/checkout.md` | drafts contract rows and stops at a Proposal |
| `/ai-contract-to-tests knowledge/contracts/checkout.contract.yaml` | writes tests for the rows Gate 1 reports missing, then re-runs the gate |

## Run it

```bash
npm install
npx playwright install
npm run gate:1                 # coverage gate, no browser needed
npx playwright test            # 34 tests, Chromium + Firefox
npx playwright test --grep @CHK-E03   # one contract row
```

## Structure

```
requirements/          numbered rules, written by people
knowledge/contracts/   testable rows with stable ids
src/domain/            catalogue, pricing, contract loader (pure TypeScript)
src/pages/             page objects
src/fixtures/          signed-in fixture
tests/                 one test per row, tagged with its id
scripts/               Gate 1
pipelines/             agent instructions behind the slash commands
AGENTS.md              rules every agent follows
```

The demo login in `src/fixtures/test.ts` is the public account shown on the saucedemo login page.
