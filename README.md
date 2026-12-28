# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

# Group 03

| Matric  | Shop             | Feature                         | Branch                                     | Folder                                 |
| ------- | ---------------- | ------------------------------- | ------------------------------------------ | -------------------------------------- |
| 2411147 | Saruwar Café     | Opening hours and sold out (12) | `feature-opening-hours-sold-out`           | `src/features/opening_hours_sold_out/` |
| 2417377 | Aubasani Bistro  | Promotions (10)                 | `feature-promotions`                       | `src/features/promotions/`             |
| 2320619 | Roti Canai Ahmad | Ratings and reviews (7)         | `feature-ratings` `feature-ratings-vendor` | `src/features/ratings_reviews/`        |
| 2416015 | BurgerCrysHappy  | Favourites (9)                  | `feature-favourites`                       | `src/features/favourites/`             |
| 2518745 | Sedap Corner     | Allergen and halal info (2)     | `feature-allergens`                        | `src/features/allergens/`              |

Hosting URL: https://capstone-team-alpha.web.app

## Offline behaviour (v1.1)

| What                              | Handled by                  | Strategy / behaviour                                  | Owner      |
| --------------------------------- | --------------------------- | ----------------------------------------------------- | ---------- |
| App shell (HTML, JS, CSS, icons)  | Precache                    | Precache                                              | Setup lead |
| Page URLs (/shop/:id, /orders)    | navigateFallback            | index.html                                            | Setup lead |
| /\_\_/auth/ (Google sign-in)      | Denylist                    | Network only                                          | Setup lead |
| Menu photos                       | menu-images                 | CacheFirst                                            | Setup lead |
| Firestore data                    | Firestore cache             | Cached reads, queued writes                           | Setup lead |
| Opening hours and sold-out data   | opening-hours-sold-out-data | StaleWhileRevalidate                                  | 2411147    |
| Opening hours and sold-out screen | Firestore cache             | Saved copy; changes wait to send offline              | 2411147    |
| Promotions help data              | promotions-data             | StaleWhileRevalidate                                  | 2417377    |
| Promotions and promo codes        | Firestore cache             | Saved copy; cached lookup and queued changes offline  | 2417377    |
| Allergen and halal data           | allergens-data              | StaleWhileRevalidate                                  | 2518745    |
| Allergen filter and halal screen  | Firestore cache             | Saved copy; offline filtering and queued vendor edits | 2518745    |
| Ratings and reviews labels        | ratings-reviews-data        | StaleWhileRevalidate                                  | 2320619    |
| Ratings and reviews screen        | Firestore cache             | Saved copy; new reviews wait to send offline          | 2320619    |
| Favourites labels                 | favourites-data             | StaleWhileRevalidate                                  | 2416015    |
| Favourites screen                 | Firestore cache             | Saved copy, changes queued                            | 2416015    |
