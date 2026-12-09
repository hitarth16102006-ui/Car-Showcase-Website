# AUTOVERSE

AUTOVERSE is a responsive, React single-page car showcase built with Vite and standard JavaScript/JSX. It brings the original 33-car collection, vehicle photography and dark premium visual style into a client-side app.

## Features

- Lazy-loaded React Router routes for the home page, inventory, nested vehicle details, comparison, garage, contact, account, admin and legal pages.
- Search, brand/fuel/transmission/price filters, sorting and pagination.
- Vehicle details with gallery, colour selection, specifications, features, reviews and an EMI estimate.
- Saved garage and up-to-three-car comparison lists, persisted with browser local storage.
- Test-drive bookings, enquiries and editable request statuses in the garage.
- A protected, demo sign-in flow and an admin form for adding/removing vehicle listings.
- Responsive layouts, theme toggle, modal dialogs, validation and toast feedback.
- Simulated JSON API requests with network delay, loading states, error messaging and retry.

## Run locally

```bash
npm install
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173`). Use the in-app sign-in form to access `/admin`; this is only a client-side demo, not production authentication.

## Build and test

```bash
npm test
npm run build
npm run preview
```

The production build is written to `dist/`. SPA fallback configuration is included for Vercel (`vercel.json`) and Netlify (`public/_redirects`).

## Configuration and persistence

The checked-in `.env` uses:

- `VITE_APP_NAME` for the page title and app branding.
- `VITE_API_BASE_URL=mock` to fetch the local JSON catalogue through the simulated API service. To use a real API, set this to a base URL that provides a `GET /cars` endpoint.

Garage items, comparison selections, account state, requests, and custom vehicle listings are stored in the browser's local storage. This front-end demonstration does not send forms to a dealership or provide real authentication, availability, pricing, or financing.

## Project structure

- `src/` — React entry point, routes, pages, components, hooks, context, service and catalogue JSON.
- `Images/` — original car photography and favicon; copied into the production build.
- `CSS/` — original stylesheets, retained and extended by `src/styles/app.css`.
- `HTML/`, `JS/` — original static implementation retained for its existing catalogue helpers and Jest regression tests; the Vite app is served from the repository root.
- `tests/` — regression tests for the original catalogue, wishlist and comparison helpers.

## License

Student project. Vehicle names, brands and logos belong to their respective manufacturers and are used descriptively only.
