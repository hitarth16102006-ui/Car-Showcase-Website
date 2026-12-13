# AUTOVERSE

AUTOVERSE is a responsive React + Vite single-page car showcase, comparison, and enquiry platform. It brings a curated 33-car collection, vehicle photography, interactive filtering, and dark/light themes into a clean client-side application.

## Features

- Lazy-loaded React Router routes for the home page, inventory, vehicle details (with Overview, Specifications, Features & Reviews, and EMI calculator tabs), comparison, garage, contact, account, admin, and legal pages.
- Real-time debounced search, brand/fuel/transmission/price filters, sorting, pagination, and URL query parameter syncing.
- Vehicle detail views with multi-angle colour gallery, variant selector, specifications, owner reviews, and an interactive EMI calculator.
- Saved garage and up-to-three-car comparison lists persisted with `localStorage`.
- Test-drive bookings, concierge enquiries, and editable request statuses in My Garage.
- Protected demo sign-in flow and an Admin panel for adding and removing vehicle listings.
- Responsive layouts, dark/light theme toggle, accessible modals with focus trapping, validation, and toast notifications.
- Simulated JSON API service with abortable requests, loading skeletons, error handling, and retry.

## Run locally

```bash
npm install
npm run dev
```

Vite starts a local dev server (usually `http://localhost:5173`). Use the in-app sign-in form (`/login`) to access `/admin` — this is a client-side demo, not production authentication.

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
- `VITE_API_BASE_URL=mock` to fetch the local JSON catalogue through the simulated API service. To connect a backend API, set this to a base URL that serves `GET /cars`.

Garage items, comparison selections, account state, requests, theme preference, and custom vehicle listings are stored in the browser's `localStorage`.

## Project structure

- `src/` — React entry point (`main.jsx`), router (`App.jsx`), pages, reusable components, `CarContext`, custom hooks (`useDebounce`, `useLocalStorage`), helpers, service layer, CSS (`styles/`), and `data/cars.json`.
- `public/Images/` — Vehicle photography and favicon served statically at `/Images/*`.
- `tests/` — Jest + React Testing Library unit and component tests covering helpers, `CarContext`, `CarsPage`, `TestDriveModal`, and `CarDetailsPage`.
- `index.html`, `vite.config.js`, `vercel.json`, `public/_redirects` — Vite and SPA deployment configuration.

## License

Student project. Vehicle names, brands, and trademarks belong to their respective manufacturers and are used descriptively only.
