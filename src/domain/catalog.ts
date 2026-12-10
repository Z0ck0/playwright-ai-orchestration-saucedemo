/** Product catalogue of saucedemo.com. Keys are the names contracts use. */
export const catalog = {
  backpack: { id: 'sauce-labs-backpack', name: 'Sauce Labs Backpack', price: 29.99 },
  bikeLight: { id: 'sauce-labs-bike-light', name: 'Sauce Labs Bike Light', price: 9.99 },
  boltTShirt: { id: 'sauce-labs-bolt-t-shirt', name: 'Sauce Labs Bolt T-Shirt', price: 15.99 },
  fleeceJacket: { id: 'sauce-labs-fleece-jacket', name: 'Sauce Labs Fleece Jacket', price: 49.99 },
  onesie: { id: 'sauce-labs-onesie', name: 'Sauce Labs Onesie', price: 7.99 },
} as const;

export type ProductKey = keyof typeof catalog;
export type Product = (typeof catalog)[ProductKey];

export function product(key: string): Product {
  if (!(key in catalog)) throw new Error(`Unknown product "${key}" in contract`);
  return catalog[key as ProductKey];
}
