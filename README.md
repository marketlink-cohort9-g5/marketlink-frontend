# marketlink-frontend# marketlink-frontend# marketlink-frontend# MarketLink Frontend

MarketLink connects small retailers (provision shops, mini-marts, cosmetics sellers, pharmacies) with wholesalers and distributors. Retailers search products, compare wholesale prices and stock, and place restock orders for pickup or delivery. Wholesalers list products, keep prices and stock current, and manage incoming orders.

This repository contains the **frontend** (Cohort 9 capstone, Group 5). Read [CONTRIBUTING.md](CONTRIBUTING.md) before you write any code.

## Quick links

| Resource | Link |
| --- | --- |
| Figma (designs and prototype) | [add link] |
| Jira board | [add link] |
| Backend API docs | [add link] |
| Live preview | [add link] |
| Team chat | [add link] |

## Tech stack

- HTML, JavaScript, Tailwind CSS
- Mock data in `data/` until the backend endpoints are ready
- Hosting: [Netlify / Vercel]

## Getting started

1. Clone the repo: `git clone [repo URL]`
2. Open the folder in your editor.
3. Open `index.html` in the browser, or use a local server such as VS Code Live Server.
4. Create your feature branch (see CONTRIBUTING.md) before you change anything.

## Folder structure

```
marketlink-frontend/
├── index.html          # landing / entry page
├── pages/              # one HTML file per screen (e.g. search.html, cart.html)
├── components/         # reusable UI pieces (product card, price row, badge)
├── js/
│   ├── api.js          # all backend calls live here
│   ├── auth.js         # login state and role-based routing
│   └── utils.js        # shared helper functions
├── data/               # mock JSON used before the backend is ready
├── assets/             # images and icons (keep files small)
└── README.md
```

## Who owns what

Each person owns one area. Please do not edit another person's files without telling them first.

| Area | Owner | Main files and screens |
| --- | --- | --- |
| 1. Foundation and shared components | [name] | `components/`, layout, navbar, buttons, inputs, cards, badges, price row, store pages, `data/` |
| 2. Auth and admin | [name] | login, role-based routing, retailer and wholesaler registration, `js/auth.js`, admin panel |
| 3. Search and comparison | [name] | product search, filters, comparison view (price per carton, MOQ, stock, distance) |
| 4. Cart and checkout | [name] | cart, delivery or pickup choice, checkout, order confirmation |
| 5. Orders and notifications | [name] | order tracking, order history, reorder, ratings, alerts |
| 6. Wholesaler products | [name] | product and price manager (bulk edit), store profile, delivery zones |
| 7. Wholesaler orders | [name] | orders queue with partial fulfilment, order status updates (ready, dispatched, completed), sales summary |

Areas 6 and 7 share the wholesaler portal. The two owners should agree on its layout, navigation, and order data shape with the backend developer.

**Team lead / merger:** [name]

**Review rotation:** each person reviews the pull requests of the next person in this order: [name 1] → [name 2] → [name 3] → [name 4] → [name 5] → [name 6] → [name 7] → back to [name 1].

## Shared components

Before you build a UI piece, check this list. If it already exists, use it.

| Component | File | Owner | Status |
| --- | --- | --- | --- |
| Navbar | `components/navbar` | Area 1 | [todo / done] |
| Button | `components/button` | Area 1 | [todo / done] |
| Product card | `components/product-card` | Area 1 | [todo / done] |
| Price row (wholesaler, price per carton, MOQ, stock) | `components/price-row` | Area 1 | [todo / done] |
| Order status badge | `components/status-badge` | Area 1 | [todo / done] |

Add new shared components to this table when you create them.

## Design and UX rules

- Mobile-first. Test on a real phone.
- Keep pages light: small images and loading placeholders, because users may have limited data.
- Every screen needs a loading state, an empty state, and an error state.
- Follow the Figma file. If something is unclear, ask the designer before improvising.

## User roles

| Role | What they can do |
| --- | --- |
| Retailer | Search, compare, order, track, reorder, review |
| Wholesaler | Manage store, products, prices, stock, and orders |
| Admin | Verify businesses, manage catalogue, resolve disputes, view analytics |

## Order states

[Agree these with the backend team and list them here, for example: pending, accepted, partially fulfilled, awaiting retailer confirmation, ready, dispatched, completed, cancelled.]

## Deployment

[Describe how and where the app is deployed, and who has access.]
