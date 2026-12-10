# Requirement: Checkout

Source: written from the behaviour of saucedemo.com. In a real project this file is exported from the product's requirements tool.

## User story
As a shopper with items in my cart I want to enter my details, review the order and confirm it.

## Flow
Cart → Your Information → Overview → Complete.

## Rules
1. "Checkout" on the cart page opens Your Information.
2. First name, last name and postal code are all required. If one is empty, an error names that field and the shopper stays on the step.
3. "Cancel" on Your Information returns to the cart; the cart is unchanged.
4. "Cancel" on Overview returns to the product list; the cart is unchanged.
5. Overview shows Item total = sum of item prices, Tax = 8 % of the item total rounded to cents, Total = Item total + Tax.
6. "Finish" shows the confirmation "Thank you for your order!" and empties the cart.
