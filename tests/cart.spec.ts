import { test, expect } from '../src/fixtures/test';
import { catalog, product } from '../src/domain/catalog';
import { loadContract } from '../src/domain/contracts';

// Each test carries the contract row id as a tag. Gate 1 reads these tags.
const contract = loadContract('CART');

test.describe(contract.title, () => {
  test('empty cart → add one product shows badge 1 and a Remove button', { tag: '@CART-T01' }, async ({ inventory, page }) => {
    await expect(inventory.cartBadge).toBeHidden();

    await inventory.addToCart(catalog.backpack);

    await expect(inventory.cartBadge).toHaveText('1');
    await expect(page.getByTestId(`remove-${catalog.backpack.id}`)).toBeVisible();
  });

  test('adding another product increases the badge', { tag: '@CART-T02' }, async ({ inventory }) => {
    await inventory.addToCart(catalog.backpack);
    await inventory.addToCart(catalog.bikeLight);

    await expect(inventory.cartBadge).toHaveText('2');
  });

  test('removing one of several products decreases the badge', { tag: '@CART-T03' }, async ({ inventory }) => {
    await inventory.addToCart(catalog.backpack);
    await inventory.addToCart(catalog.bikeLight);

    await inventory.removeFromCart(catalog.backpack);

    await expect(inventory.cartBadge).toHaveText('1');
  });

  test('removing the last product hides the badge', { tag: '@CART-T04' }, async ({ inventory }) => {
    await inventory.addToCart(catalog.onesie);

    await inventory.removeFromCart(catalog.onesie);

    await expect(inventory.cartBadge).toBeHidden();
  });

  test('removing a product on the cart page updates list and badge', { tag: '@CART-T05' }, async ({ inventory, cart }) => {
    await inventory.addToCart(catalog.backpack);
    await inventory.addToCart(catalog.onesie);
    await inventory.openCart();

    await cart.remove(catalog.backpack);

    await expect(cart.itemNames).toHaveText([catalog.onesie.name]);
    await expect(inventory.cartBadge).toHaveText('1');
  });

  test('the cart survives a page reload', { tag: '@CART-T06' }, async ({ inventory, cart, page }) => {
    await inventory.addToCart(catalog.backpack);
    await inventory.addToCart(catalog.bikeLight);

    await page.reload();

    await expect(inventory.cartBadge).toHaveText('2');
    await inventory.openCart();
    await expect(cart.itemNames).toHaveText([catalog.backpack.name, catalog.bikeLight.name]);
  });

  for (const example of contract.examples ?? []) {
    const added = (example.add as string[]).map(product);
    const expected = (example.expectCartOrder as string[]).map((k) => product(k).name);

    test(`cart lists products in the order added (${example.id})`, { tag: `@${example.id}` }, async ({ inventory, cart }) => {
      for (const p of added) await inventory.addToCart(p);
      await inventory.openCart();

      await expect(cart.itemNames).toHaveText(expected);
    });
  }
});
