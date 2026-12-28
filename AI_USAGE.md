# AI usage log

## Feature 12: Opening hours and sold out (2411147)

- **Tool:** Gemini
- **What I asked for:** Help me add a vendor control for opening hours and sold-out menu items, save those values in Firestore, show the updates to students, and set the related security rules.
- **What AI suggested:** It suggested adding an opening-hours form to the vendor dashboard, a sold-out checkbox for each menu item, and Firestore update functions. It also suggested updating the menu cards so students can see sold-out items and cannot add them to their cart, and adjusting the rules so only the shop’s vendor can edit the feature data.
- **What I changed:** I adapted the suggested imports and folder path to match my project, connected the controls to my existing dashboard and menu manager, and kept the existing `available` field in sync with `soldOut`. I’m leaving offline support for the PWA work in Weeks 11–12.

## Feature 10: Promotions (2417377)

- **Tool:** Gemini
- **What I asked for:** Help me add a vendor control for creating and managing promo codes, save them in a top-level `promos` collection in Firestore, let students view active promos and apply them at checkout, and set up the required security rules.
- **What AI suggested:** It suggested building a promotions module (`promoService.js`, `VendorPromoManager.jsx`, `PromoCheckoutBox.jsx`, and `VendorPromoBanner.jsx`) to create, pause, or delete percentage and fixed-RM promo codes, display active promos on the shop page, validate and apply discounts in the cart, record promo details on orders, and restrict `promos` writes in `firestore.rules` to the shop’s owner.
- **What I changed:** I adapted the imports and folder structure to match our `src/features/promotions/` convention, wired the components and discount logic into our existing `DashboardPage.jsx`, `VendorPage.jsx`, `CartPage.jsx`, and `orders.js` service, updated `firestore.rules` using our existing `vendorOwner` helper, and published the rules to Firebase Console.

## Feature 2: Allergen and halal information (2518745)

- **Tool:** Gemini
- **What I asked for:** I asked for help structuring my allergen and halal information feature, letting vendors choose dietary options when adding dishes, showing badges and an allergen filter to students, and restricting edits so only the shop owner can change their own items.
- **What AI suggested:** It gave me sample React code for dietary badges, allergen filter checkboxes, vendor selection inputs, and a security rule that checks shop ownership.
- **What I changed:** I tailored the allergen choices and halal labels to fit our campus stalls, made sure my code merged cleanly alongside my groupmate’s sold-out feature without breaking older menu items that do not have dietary tags yet, and tested allowed versus blocked updates in Firebase Rules Playground.

## Feature 9: Favourites (2416015)

- **Tool:** Gemini
- **What I asked for:** Brainstorming and quick syntax and logic checks while implementing the Favourites feature (`users/{uid}/favourites`), toggling favourite buttons on menu items across vendors, and viewing saved dishes from a homepage button.
- **What AI suggested:** It offered initial ideas for structuring Firestore subcollection listeners, toggling favourite states, and checking `isUser(uid)` security-rule patterns.
- **What I changed:** I designed and implemented the Favourites feature across `src/features/favourites/` (`favouritesService.js`, `useFavourites.js`, `FavouriteButton.jsx`, and `FavouritesPage.jsx`), integrated the homepage button and menu-card toggles across `App.jsx`, `HomePage.jsx`, `VendorPage.jsx`, `MenuList.jsx`, and `MenuItemCard.jsx` to fit existing hooks and styling, added the `users/{uid}/favourites` rule in `firestore.rules`, and manually tested everything in `npm run dev` before pushing to `feature-favourites`.

## Feature 7: Ratings and reviews (2320619)

- **Tool:** Claude
- **What I asked for:** Help implenting 'Rating and Review' feature, where user can give 1-5 start and write a review after the order has 'Collected'. The rating and review also appear on Vendor Pages and Vendor Cards. Other than that, AI usage is to understand Firestore security rules and guiding me in git without touching teammates' work.
- What AI suggested: Using the order ID as the review's document ID so a second review for the same order cannot exist, and a `reviews` rules block that only allows creating reviews, checks the rating is 1–5 and the comment is at most 200 characters. It also suggested saving `vendorId` on each review so vendors can list their own, and calculating the overall rating when the page loads instead of storing it on the vendor document.
- What I changed: Implemented the feature in `src/features/ratings_reviews/` (`ReviewForm.jsx`, `ReviewForm.css`, `VendorRating.jsx`, `VendorReviews.jsx`) and added one import and one line each in `OrdersPage.jsx`, `DashboardPage.jsx`, `VendorPage.jsx` and `VendorCard.jsx`. Added the `reviews` block to `firestore.rules`, and made reviews readable by everyone because they hold no personal data and the home and vendor pages are public. Claude first guessed the order fields as `userId` and `collected`, but our project uses `studentUid` and `Collected`, so I shared our real rules and `OrdersPage.jsx` and fixed both the component and the rules. Claude's first overall-rating code used `getAggregateFromServer`, which failed with "The query requires an index"; I found the error in the browser console and had it rewritten to calculate the average in the browser, which needs no index. I tested by posting reviews on collected orders, refreshing, checking that other statuses show no form, and checking the ratings on the dashboard, vendor page and home page, then pushed through `feature-ratings` and `feature-ratings-vendor`.
### Ratings & Reviews: v1.1 PWA (2320619)
- Tool: Claude
- What I asked for: Help doing my part of the v1.1 PWA guide (Part B) for the Ratings and reviews feature: a caching route for my feature and making my screens behave properly offline, plus Git steps and the pull request.
- What AI suggested: Using option A (a fixed data file) by moving the star labels ("Poor" to "Excellent") into `public/data/ratings-reviews.json` and loading them with a small `useRatingLabels.js` hook. It also suggested reading reviews with a live Firestore listener (`onSnapshot` with `includeMetadataChanges`) in a new `useVendorReviews.js` hook, so the vendor page can show "Saved copy from your last visit" offline, and posting a review without `await`, so an offline review shows straight away as "Waiting to send" instead of freezing on "Posting...". It also suggested the two rows for the README offline table.
- What I changed: Added the hooks and updated `ReviewForm.jsx`, `VendorRating.jsx`, `VendorReviews.jsx` and `ReviewForm.css` in `src/features/ratings_reviews/`. Claude first gave me a `reviews.json` file and a new `vite.config.js` block, but our setup lead had already added my slot for `/data/ratings-reviews.json`, so I renamed the file to match and left `vite.config.js` unchanged. I also replaced the guide's example `tags` JSON I had first copied, because my hook reads `labels`, and Claude made the hook safe if the field is missing. When `npm run build` failed with "Cannot find package 'vitest'", I fixed it by running `npm install` after pulling. I tested with `npm run build` and `npm run preview`, checked the `ratings-reviews-data` cache in DevTools, and checked offline that reviews show with the saved-copy note and that a review posted offline shows "Waiting to send" and then syncs. I added my two rows to the README offline table and pushed through `pwa-2320619`.

## Testing, performance, and Firebase Hosting (2411147)

- **Tool:** Gemini
- **What I asked for:** Compare the lab sheet with `s3_group3` and tell me which files need work, in order, using the code already in the project.
- **What AI suggested:** The project already has `memo` on `MenuItemCard.jsx`, `useCallback` and `useMemo` in `CartProvider.jsx`, and lazy-loaded pages in `App.jsx`. The suggested remaining work is to add Vitest and Testing Library, write tests for checkout validation, menu cards, protected routes, and my Feature 7 note function, then configure Firebase Hosting with the single-page-app rewrite.
- **What I kept, changed, or rejected:** I checked the suggestions against the actual files and kept the existing performance changes. I have not applied the test or Hosting setup yet, so I will update this entry after I make and verify those changes.
- **One thing the AI got wrong and how I fixed it:** The project has `src/firestore.rules`, but Firebase CLI needs the rules path configured in the root `firebase.json`. I checked the project tree and noted that the root Firebase configuration still needs to be created or completed before deployment.

## Feature 12: Opening hours, sold out, and PWA offline support (2411147)

- **Tool:** Gemini
- **What I asked for:** Help me complete Feature 12 so vendors can update opening hours and mark menu items sold out, and help me set up the PWA and offline support for `s3_group3`.
- **What AI suggested:** It suggested keeping Feature 12 in `src/features/opening_hours_sold_out/`, saving vendor changes in Firestore, showing sold-out items to students, and restricting edits to the shop’s vendor. For the PWA, it suggested persistent Firestore caching, an offline banner, a service worker, an install prompt, and showing when an offline write is waiting to sync.
- **What I changed:** I connected the opening-hours editor and sold-out toggle to the dashboard, menu manager, vendor page, and Firestore service. I set up the PWA configuration, offline banner, install/update prompts, and Firestore cache. I also changed the dashboard so Open now and Opening hours track their pending messages separately. I pushed that dashboard change to `pwa-2411147` in commit `6a8a40c`. The remaining offline-order changes are still in my working tree and need their own review and commit.
- **Testing and Hosting:** `npm run test:run` passed 13 tests across 5 files, and `npm run build` completed. Firebase Hosting is configured to serve `dist` with a single-page-app rewrite. I still need to deploy the final PWA changes to publish them.
- **One thing the AI got wrong and how I corrected it:** The AI initially suggested that the shop mismatch came from stale vendor data. Comparing the Firebase project IDs showed that `campuseats` uses `campuseats-2411147` and `s3_group3` uses `capstone-team-alpha`. Their order histories are separate, so their old orders cannot match.- **One thing the AI got wrong and how I corrected it:** The AI first told me to push the dashboard commit from `feature-offline-orders`, but I wanted it on `pwa-2411147`. I clarified the target branch, stashed my other changes, cherry-picked commit `09f0a33` onto `pwa-2411147`, pushed commit `6a8a40c`, then restored the stashed work.
- **One thing the AI got wrong and how I corrected it:** The AI first blamed stale vendor data and suggested changing `useVendor.js` and the cart keys. The screenshots didn’t support that: the offline page showed an older order, with a different time and item, and no “Waiting to send” notice. I checked the order details and corrected the explanation: cached orders and new pending offline orders are different, so only a real pending write should show that notice.


## Feature 2: Allergen and halal info — PWA v1.1 offline support (2518745)

- **Tool:** GitHub Copilot and Gemini
- **What I asked for:** I used Copilot to summarize the starter folder from the lecturer, then asked Gemini to guide me through my PWA member tasks. setting up offline caching for my allergen feature, adding offline notices, checking a dashboard permission error, and sorting out my Git branch.
- **What AI suggested:** Putting my allergen list and a short offline note into allergens.json, fetching it with a React hook so the service worker caches it, and using online status checks to show offline messages in my filter and vendor form. It also compared our Firestore rules to spot why the dashboard was blocked.
- **What I changed:** I adjusted the hook to match my teammates' AbortController style and kept my original allergen list as a fallback. I also reverted accidental package-lock.json changes before committing, tested the offline filter and cache in DevTools using the production preview, updated README.md, and renamed my branch to match the group format.
- **One thing the AI got wrong and how I corrected it:** GGemini's first draft of allergens.json only listed four allergens (`Nuts`, `Seafood`, `Dairy`, `Gluten`) instead of all six we use adding `Eggs` and `Soy`.