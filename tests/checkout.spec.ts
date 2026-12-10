import { test, expect, customer } from '../src/fixtures/test';
import { catalog, product } from '../src/domain/catalog';
import { expectedSummary } from '../src/domain/pricing';
import { loadContract } from '../src/domain/contracts';
import { CheckoutPage } from '../src/pages/CheckoutPage';

const contract = loadContract('CHK');

test.describe(contract.title, () => {
  test.describe('transitions', () => {
    test.beforeEach(async ({ inventory }) => {
      await inventory.addToCart(catalog.backpack);
      await inventory.openCart();
    });

    test('cart → Checkout opens Your Information', { tag: '@CHK-T01' }, async ({ cart, checkout, page }) => {
      await cart.checkout();

      await expect(page).toHaveURL(/checkout-step-one\.html/);
      await expect(checkout.firstName).toBeVisible();
    });

    test('Cancel on Your Information returns to an unchanged cart', { tag: '@CHK-T02' }, async ({ cart, checkout, page }) => {
      await cart.checkout();
      await checkout.cancelButton.click();

      await expect(page).toHaveURL(/cart\.html/);
      await expect(cart.itemNames).toHaveText([catalog.backpack.name]);
    });

    test('Cancel on Overview returns to the product list, cart unchanged', { tag: '@CHK-T03' }, async ({ inventory, cart, checkout, page }) => {
      await cart.checkout();
      await checkout.fillCustomerInfo(customer);
      await checkout.cancelButton.click();

      await expect(page).toHaveURL(/inventory\.html/);
      await expect(inventory.cartBadge).toHaveText('1');
    });

    test('Finish confirms the order and empties the cart', { tag: '@CHK-T04' }, async ({ inventory, cart, checkout }) => {
      await cart.checkout();
      await checkout.fillCustomerInfo(customer);
      await checkout.finishButton.click();

      await expect(checkout.completeHeader).toHaveText('Thank you for your order!');
      await expect(inventory.cartBadge).toBeHidden();
    });
  });

  test.describe('boundaries', () => {
    for (const b of contract.boundaries ?? []) {
      test(`empty ${b.emptyField} blocks the step (${b.id})`, { tag: `@${b.id}` }, async ({ inventory, cart, checkout, page }) => {
        await inventory.addToCart(catalog.bikeLight);
        await inventory.openCart();
        await cart.checkout();

        await checkout.fillCustomerInfo({ ...customer, [b.emptyField]: '' });

        await expect(checkout.error).toContainText(b.error);
        await expect(page).toHaveURL(/checkout-step-one\.html/);
      });
    }
  });

  test.describe('worked examples', () => {
    for (const e of contract.examples ?? []) {
      const basket = (e.basket as string[]).map(product);
      const want = expectedSummary(basket);

      test(`Overview totals for ${basket.length} item(s) match the domain model (${e.id})`, { tag: `@${e.id}` }, async ({ inventory, cart, checkout }) => {
        for (const p of basket) await inventory.addToCart(p);
        await inventory.openCart();
        await cart.checkout();
        await checkout.fillCustomerInfo(customer);

        expect.soft(CheckoutPage.amount(await checkout.subtotal.textContent())).toBe(want.itemTotal);
        expect.soft(CheckoutPage.amount(await checkout.tax.textContent())).toBe(want.tax);
        expect.soft(CheckoutPage.amount(await checkout.total.textContent())).toBe(want.total);
      });
    }
  });
});
