# s3-group3 · Section 3 · Group 03
CampusEats for IIUM: one app, every member's shop.
Live: https://capstone-team-alpha.web.app

## Members
| Matric  | Role       | Shop             | Feature                         | Branch                                        | Folder                                 |
| ------- | ---------- | ---------------- | ------------------------------- | --------------------------------------------- | -------------------------------------- |
| 2411147 | Setup lead | Saruwar Café     | Opening hours and sold out (12) | `feature-opening-hours-sold-out`              | `src/features/opening_hours_sold_out/` |
| 2417377 | Member     | Aubasani Bistro  | Promotions (10)                 | `feature-promotions` `pwa-promotions-2417377` | `src/features/promotions/`             |
| 2320619 | Member     | Roti Canai Ahmad | Ratings and reviews (7)         | `feature-ratings` `feature-ratings-vendor`    | `src/features/ratings_reviews/`        |
| 2416015 | Member     | BurgerCrysHappy  | Favourites (9)                  | `feature-favourites`                          | `src/features/favourites/`             |
| 2518745 | Member     | Sedap Corner     | Allergen and halal info (2)     | `feature-allergens`                           | `src/features/allergens/`              |

## Features
| Feature                         | Problem it solves (who it helps)                                                                        | Screen / route                                        | Firestore data                                | Offline strategy                                                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Opening hours and sold out (12) | Students need accurate shop hours and item availability before ordering (students & vendors)            | `/shop/:id`, Vendor dashboard                         | `openHours`, `soldout` fields                 | `StaleWhileRevalidate` (`opening-hours-sold-out-data`) + Firestore cache (saved copy; changes wait to send offline)  |
| Promotions (10)                 | Students can't discover or apply stall discounts at checkout; vendors manage codes (students & vendors) | `/shop/:id` (banner), Cart checkout, Vendor dashboard | `promos`                                      | `StaleWhileRevalidate` (`promotions-data`) + Firestore cache (saved copy; cached lookup and queued changes offline)  |
| Ratings and reviews (7)         | Students can't tell which stall is good (students & vendors)                                            | `/shop/:id`, Vendor dashboard                         | `reviews`                                     | `StaleWhileRevalidate` (`ratings-reviews-data`) + Firestore cache (saved copy; new reviews wait to send offline)     |
| Favourites (9)                  | Students can't quickly save and revisit preferred stalls or items (students)                            | Favourites page, `/shop/:id`                          | `users/{uid}/favourites`                      | `StaleWhileRevalidate` (`favourites-data`) + Firestore cache (saved copy, changes queued)                            |
| Allergen and halal info (2)     | Students need clear allergen and halal details before ordering (students & vendors)                     | `/shop/:id` (menu badges & filter), Vendor dashboard  | `allergens`, `halal` fields on each menu item | `StaleWhileRevalidate` (`allergens-data`) + Firestore cache (saved copy; offline filtering and queued vendor edits)  |

## Run it
1. git clone https://github.com/Prodhan-code/s3-group3.git && cd s3-group3
2. npm install
3. Create .env.local with the VITE_FIREBASE_* keys (from the group chat, never on GitHub)
4. npm run dev

## Test accounts (for the demo; passwords shared privately)
| Role             | Email                   |
| ---------------- | ----------------------- |
| Admin            | admin@test.com          |
| Vendor (2411147) | vendor-2411147@test.com |
| Vendor (2417377) | vendor-2417377@test.com |
| Student          | student@test.com        |

## Tech
React 19 + Vite · React Router · Context API · Firebase Auth, Firestore, Hosting · vite-plugin-pwa (Workbox)

## Releases
- v1.0 (13 Dec): every shop + every feature (screen, data, rule)
- v1.1 (28 Dec): installable, every feature works offline

## AI use
See AI_USAGE.md (each member logs their own entries under their matric).

## Offline behaviour (v1.1)
| What                              | Handled by                  | Strategy / behaviour                                  | Owner      |
| --------------------------------- | --------------------------- | ----------------------------------------------------- | ---------- |
| App shell (HTML, JS, CSS, icons)  | Precache                    | Precache                                              | 2411147    |
| Page URLs (/shop/:id, /orders)    | navigateFallback            | index.html                                            | 2411147    |
| `/__/auth/` (Google sign-in)      | Denylist                    | Network only                                          | 2411147    |
| Menu photos                       | menu-images                 | CacheFirst                                            | 2411147    |
| Firestore data                    | Firestore cache             | Cached reads, queued writes                           | 2411147    |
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

<!-- Rules: every member's matric must be in the Members table (the status check reads it).
     Matric numbers and test emails only: no names, phone numbers, real emails or passwords. -->
