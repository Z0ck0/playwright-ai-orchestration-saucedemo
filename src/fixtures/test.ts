import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

/** Public demo account shown on the saucedemo.com login page; not a secret. */
const DEMO_USER = { username: 'standard_user', password: 'secret_sauce' };

export const customer = { firstName: 'Ana', lastName: 'Petrovska', postalCode: '1000' };

type Fixtures = {
  inventory: InventoryPage;
  cart: CartPage;
  checkout: CheckoutPage;
};

export const test = base.extend<Fixtures>({
  inventory: async ({ page }, use) => {
    const login = new LoginPage(page);
    const inventory = new InventoryPage(page);
    await login.goto();
    await login.login(DEMO_USER);
    await expect(inventory.title).toHaveText('Products');
    await use(inventory);
  },
  cart: async ({ page }, use) => use(new CartPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),
});

export { expect };
