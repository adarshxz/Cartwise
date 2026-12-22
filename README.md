# Cartwise

Showdown PS 02 – Multi-echelon inventory allocation during festive mega-sales.

An interactive, client-side simulator for keeping festive orders together across Bhiwandi, Chakan and Pune. The map, demand and transit times are illustrative. It does not connect to a retailer, change real stock or dispatch orders.

## Run

Open `public/index.html` in Chrome, or serve `public` on localhost. No build or API keys required. Use HTTPS or localhost with browser storage enabled for the checkout lab. Vercel serves the public directory.

- `node tests.cjs` checks all 1,144 combinations of order volume, deadline and protected stock against feasible transfer costs.
- `node standalone.cjs` builds a self-contained Cartwise.html for offline presentations.

## Demo

1. Reset to four orders. Each needs a kurta, a diya and a set of fairy lights.
2. Pick Flash sale. Switch between Fixed quotas and Cartwise. For 12 orders in 8 hours with a 4-set reserve, moving 6 sets saves ₹330 and avoids 6 extra parcels.
3. Apply the plan to see closing balances. Open Inventory to audit the movement, or export the comparison as CSV.
4. Try a 5-hour deadline. Direct express takes 5 hours and a transfer plus delivery takes 6. Try One set short to see the trip cost outweigh the benefit.
5. In Checkout lab, run two requests for one unit. Each pair uses a fresh record and two IndexedDB read/write transactions. This is a single-browser concurrency test, not a distributed load test.

## Model

For n orders and q sets moved, the total cost in rupees is 60n + 80(n − 4 − q) + (90 + 10q if q is positive). The planner compares all integer transfers from zero through the lesser of the local shortage and Chakan's unprotected stock. A transfer requires a deadline of at least six hours. Fixed quotas force q to zero. Identical carts and one constrained SKU keep the comparison reproducible.

## Assets

The basemap and miniature illustrations were generated with ImageGen. DM Sans and Lucide licenses are included in public/assets.
