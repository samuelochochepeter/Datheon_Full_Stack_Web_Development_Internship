# Webpryme Store — E-Commerce Product Catalog & Interactive Shopping Cart

**Author:** Samuel Ochoche Peter  
**Programme:** Datheon Full Stack Web Development Internship  
**Task:** 4

A responsive demo storefront built with HTML5, CSS3, and vanilla JavaScript. Products are fetched from FakeStoreAPI, and the shopping bag persists in browser localStorage. Checkout is simulated: it does not process payments, collect personal information, transmit orders, or ship products.

## Run the project

1. Extract the ZIP and open the `Task_4_Ecommerce_Store` folder in VS Code.
2. Use **Live Server**, or open a terminal in that folder and run:

```bash
python -m http.server 8000
```

On Windows, you can use `py -m http.server 8000` if `python` is unavailable. Open `http://localhost:8000` in your browser. Use a local HTTP server rather than double-clicking the HTML file so that fetching the bundled JSON catalog works consistently.

No Node installation, API key, npm installation, database, or build step is needed to run the app. Node is only needed for the optional tests. Google Fonts is optional; system fonts are used when it cannot load.

## Features

- Fetch product data asynchronously from `https://fakestoreapi.com/products`.
- Display images, descriptions, categories, USD prices, ratings, rating counts, and rule-based badges.
- Search titles, descriptions, and categories.
- Filter Electronics, Jewelry, Men's clothing, and Women's clothing.
- Sort by featured order, price ascending/descending, rating, or name.
- Open accessible product-detail dialogs.
- Add products to a slide-out shopping bag with a quantity badge.
- Increase and decrease quantities, remove individual products, and cap quantity at 99 per product.
- Persist product IDs and quantities using localStorage.
- Calculate line totals, subtotal, illustrative tax, shipping, and total using integer cents.
- Show progress toward free demo shipping.
- Review a checkout summary and place a simulated order with an itemized confirmation.
- Clear the bag after a simulated order.
- Show loading, empty-search, API fallback, storage-warning, and unrecoverable-error states.
- Use a responsive CSS Grid, native dialogs, labelled controls, keyboard focus states, and reduced-motion preferences.

## Demo pricing rules

| Rule | Calculation |
| --- | --- |
| Currency | USD |
| Product subtotal | Unit price in cents × quantity |
| Illustrative tax | 7.5% of subtotal, rounded to the nearest cent |
| Demo shipping | $8 below a $100 subtotal |
| Free demo shipping | Subtotal of $100 or more |
| Empty bag | $0 shipping and $0 tax |

These are project assumptions, not actual tax advice or a delivery offer. All rules are disclosed in the interface. Totals shown at checkout match the shopping bag.

## API and fallback behavior

The app first requests the live FakeStoreAPI products endpoint with a 12-second timeout. If that fails or returns invalid data, it loads `catalog-sample.json`, a bundled snapshot of the same 20 FakeStoreAPI products captured on 4 December 2026. A visible notice identifies sample mode and provides a retry button. The fallback is never described as a successful live request.

Product images for the bundled catalog are stored in `assets/` so the demo does not depend on external image availability. Runtime images can fall back to the source URL and then a neutral image placeholder. New products outside the bundled IDs use their validated FakeStoreAPI image URLs. If both catalog sources fail, a clear error and retry control are shown.

## Project structure

```text
Task_4_Ecommerce_Store/
├── index.html
├── style.css
├── script.js
├── cart-core.js
├── icon.svg
├── catalog-sample.json
├── assets/
│   ├── product-1.png ... product-20.png
│   └── image-unavailable.svg
├── tests/
│   └── cart-core.test.cjs
└── README.md
```

The submission ZIP uses this flat, deployable structure. The managed hosting checkout keeps the browser files in `dist/`; no compilation is required.

## Code guide

- `cart-core.js`: pure, testable functions `addToCart()`, `removeFromCart()`, `updateQuantity()`, `calculateTotal()`, cart validation, and catalog selection.
- `script.js`: asynchronous fetching, DOM rendering, localStorage persistence, dialogs, filters, checkout review, and confirmation.
- `style.css`: responsive grids, shopping drawer, product layout, focus styling, and reduced-motion rules.

Catalog content is inserted with `textContent`, not interpolated as HTML. Cart storage is validated before use. Storage errors produce a visible warning while allowing in-memory use. Items unavailable in a loaded catalog are removed with a notification.

## Testing

From the extracted project folder, optionally run:

```bash
node --test tests/cart-core.test.cjs
```

All 11 automated checks passed. They cover immutable cart updates, removal, quantity limits, empty-cart totals, tax rounding, the exact free-shipping threshold, unavailable products, malformed saved data, category/search combinations, sorting, and invalid catalog responses.

Browser checks passed for the live 20-product catalog, six-item Electronics filter, empty search, price sorting, add-to-bag, quantity changes, saved cart after reload, product details, simulated checkout confirmation, and bag clearing. The 390-pixel phone-width layout and mobile shopping drawer were also inspected.

## GitHub submission and hosting

1. Add this entire `Task_4_Ecommerce_Store` folder to your public `Datheon_Full_Stack_Web_Development_Internship` repository.
2. Include all source files, assets, the JSON snapshot, and tests. Do not upload only the ZIP.
3. Deploy the folder using GitHub Pages, Netlify, or Vercel. For a static host, serve this directory directly; no build command is needed.
4. If GitHub Pages publishes your repository root, use the `Task_4_Ecommerce_Store/` path beneath that published site URL.
5. Add your verified public live URL to this README and the main internship README before submitting.

The preview supplied in chat is owner-private. Publish on your chosen public host for evaluators. No GitHub repository has been created or modified automatically.

## Limitations and attribution

- Products and images are from FakeStoreAPI: `https://fakestoreapi.com/`.
- LocalStorage is specific to the browser profile and origin. Moving from localhost to a public host starts a separate bag. Clearing site data removes the saved bag.
- There is no real stock system, authentication, backend order database, payment gateway, or fulfillment.
- Demo order confirmations exist in memory while the dialog is open; they are not permanent order records.
- Multiple tabs receive cart updates. Simultaneous edits use last-write-wins behavior. Checkout is invalidated if another tab changes the bag.
- Prices are re-read from the loaded catalog. This is an internship demonstration, not a production commerce system.
