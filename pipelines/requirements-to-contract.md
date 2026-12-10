# Pipeline: requirements → contract

**Input:** one file in `requirements/` (for example `requirements/checkout.md`).
**Output:** a new or updated `knowledge/contracts/<area>.contract.yaml`.
**Stops at:** a Proposal for a human to approve. Nothing is written before approval.

## Steps

1. Read the requirement file and the existing contract for that area, if any.
2. Read `src/domain/` to see which concepts already have a model (catalogue, pricing).
3. Draft contract rows. Each rule in the requirement becomes one or more rows:
   - **transitions** (`<AREA>-Tnn`): a state, an action, the next state, and what the user sees.
   - **boundaries** (`<AREA>-Bnn`): input that must stop the flow, with the exact error text.
   - **examples** (`<AREA>-Enn`): concrete inputs whose expected output a domain function computes.
4. Every row carries `rule:` pointing to the numbered rule it comes from. A rule with no row is a gap: list it.
5. Keep existing ids stable. Never renumber; add new ids at the end.
6. If an example needs a number (a total, a count), add or extend a pure function in `src/domain/` instead of typing the number into the contract.

## Proposal (show this, then wait)

```
Proposal · requirements → contract · <area>
Scope: <one sentence: what changes and why>
New rows:      <ids>
Changed rows:  <ids>        (omit if none)
Rules without a row: <rule numbers>   (omit if none)
Domain changes: <files>     (omit if none)
Approve? (yes / edit / no)
```

Show only the lines that apply. Do not add commentary around the Proposal.
