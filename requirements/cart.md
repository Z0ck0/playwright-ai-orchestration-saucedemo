# Requirement: Shopping cart

Source: written from the behaviour of saucedemo.com. In a real project this file is exported from the product's requirements tool (Confluence, Jira, Notion).

## User story
As a signed-in shopper I want to add and remove products, so that my cart contains exactly what I intend to buy.

## Rules
1. The cart starts empty after sign-in. The cart icon shows no badge when the cart is empty.
2. Adding a product from the product list increases the badge by one, and its button changes from "Add to cart" to "Remove".
3. Removing a product from the product list decreases the badge by one.
4. Removing the last product hides the badge.
5. The cart page lists exactly the products that were added, in the order they were added.
6. Removing a product on the cart page removes it from the list and updates the badge.
7. The cart survives a page reload.
