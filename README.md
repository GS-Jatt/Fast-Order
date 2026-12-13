# Fast Order

A food-ordering web app for one made-up quick-service restaurant: pizza, burgers, wraps, sides, drinks and desserts. It's a portfolio demo. Orders are real records in a real database, but nothing gets cooked or delivered.

This repo is the web app (React, TypeScript, Vite). The API is a separate Rust service: [fast_food_server](https://github.com/GS-Jatt/fast_food_server).

Live demo: `<add URL>`

## Try it without an account

The login and signup pages have two demo buttons under "Just looking?":

- **Try as a customer** signs you in as a new demo customer ("Demo guest"). Checkout comes pre-filled with a demo phone number and address.
- **Try the kitchen** signs you in as a new demo staff member ("Demo kitchen") and opens the kitchen board.

Each press creates a temporary account through `POST /api/v1/auth/demo`. Demo accounts and their orders are deleted after a day. Demo staff only see orders from demo customers. Menu edits are public, and the API restores the original menu every hour.

To watch an order move live, open the customer demo in one window and the kitchen demo in another. Place an order as the customer, then step it through the statuses on the board.

## Features

Customers:

- Browse the menu (30 dishes in 6 categories as seeded), with photos and veg / non-veg marks. Filter by category, veg only or favourites, and search by name or ingredient.
- Build a bill that lives on the server, so it follows you across devices. You can order up to 20 of each dish, and sold-out dishes can't be ordered.
- Check out with cash on delivery, then follow the order live through placed, accepted, preparing, out for delivery and delivered.
- Save favourite dishes, and reorder a past order in one tap. A toast says which dishes were added and which weren't available.
- Sign up and log in with email and password, or use the demo buttons.
- Light and dark themes. The app follows the system setting until you pick one in the header.

Kitchen staff (routes under `/kitchen`, protected by `RequireStaff`):

- An order board with New, Accepted, Preparing and Out for delivery columns, plus orders finished today. New orders show up without a reload, with a toast naming the customer. Each card moves its order one step forward, or cancels it after an in-place confirmation.
- A menu editor: add, edit or remove dishes and flip sold out. The form checks the same limits as the API, so errors show before the request goes out.

Prices and totals always come from the API in integer paise (`24900` is ₹249). The browser formats them with `formatPaise` and never adds them up itself.

## Stack

- React 19, TypeScript 6 (strict), Vite 8
- Redux Toolkit and RTK Query for API data and the auth token
- React Router 7
- styled-components 6, with design tokens as CSS variables in `src/index.css`
- Server-Sent Events (`EventSource`) for live order status and the kitchen board
- Vitest, Testing Library and jsdom for tests; ESLint with typescript-eslint
- Hosting: web on Vercel, API on Render, Postgres on Neon

## Run locally

You need Docker, Node and pnpm. pnpm's version is pinned in the `packageManager` field of `package.json`.

1. Start the API from a clone of [fast_food_server](https://github.com/GS-Jatt/fast_food_server):

   ```bash
   cp .env.example .env    # then set JWT_SECRET in .env to a long random value
   docker compose up --build
   ```

   The API listens on `http://localhost:8080` and Postgres on port 5433. By default the API accepts requests from `http://localhost:5173`.

2. Start the web app from this repo:

   ```bash
   pnpm install
   VITE_SERVER_URL=http://localhost:8080/ pnpm dev
   ```

   Open http://localhost:5173. You can also put `VITE_SERVER_URL` in a `.env` file (copy `.env.example`). The app throws on start if the variable is missing.

## Checks

```bash
pnpm test        # Vitest + Testing Library, jsdom
pnpm typecheck   # tsc --noEmit
pnpm lint        # ESLint, no warnings allowed
pnpm build       # production build into dist/
```

Tests sit next to the code they cover (`*.test.ts`, `*.test.tsx`). They cover money formatting, the bill, route guards, account and checkout validation, the menu item rules, the status timeline, live-event handling (including duplicate and out-of-order events) and the colour-contrast check below. Shared helpers live in `src/test/`.

## How the code is organised

```
src/
  app/        store, RTK Query base (adds the token, signs out on 401), useEventStream
  features/
    auth/       login, signup, demo buttons, RequireAuth / RequireStaff
    menu/       menu page, filters, dish page, quantity stepper, veg mark
    cart/       bill, bill panel, cart page
    orders/     checkout, orders list, order page, status timeline, live updates
    favorites/  favourite button and hook
    kitchen/    order board, menu editor, dish form, live updates
    theme/      light / dark toggle
  ui/         app shell (header, tab bar, footer) and shared parts (Button, Field, Receipt, Skeleton, StateMessage)
  utils/      formatPaise
  test/       render helpers, fake API and fake EventSource
```

- Each feature keeps its pages, components and API endpoints together. Endpoints are added with `api.injectEndpoints`, and response shapes are typed once in the feature's `types.ts` to match the server's DTOs.
- Routes are declared in `src/App.tsx`. A customer who opens a `/kitchen` route gets the 404 page.
- Live updates: `useEventStream` wraps `EventSource` and passes the token as `?token=`, because `EventSource` can't send headers. `useOrderEvents` patches the cached order and skips stale or repeated events. `useKitchenEvents` refetches the board on each event. Both refetch when the server sends `resync`.

## Accessibility

What was checked and fixed:

- **Contrast:** `src/tokens.test.ts` reads the light and dark token blocks in `src/index.css` and asserts WCAG AA (4.5:1) for 18 text and fill pairs, so a token change that breaks contrast fails the suite.
- **Touch targets:** buttons, chips, steppers, tabs, header and footer links are at least 44 px tall.
- **Small screens and large text:** every page was checked at 320 px wide with 200% root text, with no horizontal scrolling and nothing hidden under the tab bar.
- **Keyboard and focus:** focus is visible on every control. When the kitchen asks "Cancel this order?" or "Remove from the menu?", focus moves to Keep it, then back to the button that asked. When Add turns into a stepper, focus moves to the stepper. Field errors are tied to their inputs with `aria-describedby`, and the first invalid field gets focus.
- **Screen readers:** order status changes are announced in a polite live region. Veg / non-veg marks pair a shape with a text label, so they don't rely on colour alone.
- **Dark mode and motion:** both themes use the same tokens, and animations drop to 0 ms under `prefers-reduced-motion`.

## Known limits

- No payments: checkout is cash on delivery only. There's one restaurant and no delivery tracking beyond status steps.
- The auth token is kept in `localStorage`. That's simpler than cross-site cookies between Vercel and Render, but an XSS bug could read it.
- The event streams take the token in the URL, so it can show up in proxy or access logs.
- The API runs as a single instance. Live updates go through an in-process channel and wouldn't reach clients connected to a second instance.
- The free Render and Neon tiers sleep when idle, so the first request after a pause can be slow. The menu shows a note when loading takes a while.
- Tests are unit and component tests. There are no end-to-end tests in this repo.
