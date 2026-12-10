import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

export interface Transition {
  id: string;
  rule: number;
  from: string;
  action: string;
  to: string;
  expect?: string;
}

export interface Boundary {
  id: string;
  rule: number;
  emptyField: 'firstName' | 'lastName' | 'postalCode';
  error: string;
}

export interface Example {
  id: string;
  rule: number;
  [key: string]: unknown;
}

export interface Contract {
  id: string;
  title: string;
  source: string;
  states: string[];
  transitions?: Transition[];
  boundaries?: Boundary[];
  examples?: Example[];
}

export const CONTRACTS_DIR = join(__dirname, '..', '..', 'knowledge', 'contracts');

export function loadContract(id: string): Contract {
  const found = loadAllContracts().find((c) => c.id === id);
  if (!found) throw new Error(`No contract with id "${id}" in ${CONTRACTS_DIR}`);
  return found;
}

export function loadAllContracts(): Contract[] {
  return readdirSync(CONTRACTS_DIR)
    .filter((f) => f.endsWith('.contract.yaml'))
    .map((f) => parse(readFileSync(join(CONTRACTS_DIR, f), 'utf8')) as Contract);
}

/** Every row id a contract defines. Gate 1 needs a test tag for each. */
export function rowIds(contract: Contract): { id: string; kind: string; label: string }[] {
  return [
    ...(contract.transitions ?? []).map((t) => ({ id: t.id, kind: 'transition', label: `${t.from} → ${t.to}: ${t.action}` })),
    ...(contract.boundaries ?? []).map((b) => ({ id: b.id, kind: 'boundary', label: `empty ${b.emptyField}` })),
    ...(contract.examples ?? []).map((e) => ({ id: e.id, kind: 'example', label: `worked example (rule ${e.rule})` })),
  ];
}
