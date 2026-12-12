# AI usage log

## Feature 12: Opening hours and sold out

- **Tool:** Gemini
- **What I asked for:** Help me add a vendor control for opening hours and sold-out menu items, save those values in Firestore, show the updates to students, security-rule requirements.
- **What AI suggested:** It suggested adding an opening-hours form to the vendor dashboard, a sold-out checkbox for each menu item, and Firestore update functions. It also suggested updating the menu cards so students can see sold-out items and cannot add them to their cart, and adjusting the rules so only the shop’s vendor can edit the feature data
- **What I changed:** I adapted the suggested imports and folder path to match my project, connected the controls to my existing dashboard and menu manager, and kept the existing `available` field in sync with `soldOut`. I’m leaving offline support for the PWA work in Weeks 11–12.

## Feature 10: Promotions

- **Tool:** Gemini
- **What I asked for:** Help me add a vendor control for creating and managing promo codes, save them in a top-level `promos` collection in Firestore, let students view active promos and apply them at checkout, and set up the required security rules.
- **What AI suggested:** It suggested building a promotions module (`promoService.js`, `VendorPromoManager.jsx`, `PromoCheckoutBox.jsx`, and `VendorPromoBanner.jsx`) to create, pause, or delete percentage and fixed-RM promo codes, display active promos on the shop page, validate and apply discounts in the cart, record promo details on orders, and restrict `promos` writes in `firestore.rules` to the shop’s owner.
- **What I changed:** I adapted the imports and folder structure to match our `src/features/promotions/` convention, wired the components and discount logic into our existing `DashboardPage.jsx`, `VendorPage.jsx`, `CartPage.jsx`, and `orders.js` service, updated `firestore.rules` using our existing `vendorOwner` helper, and published the rules to Firebase Console.

### Feature 2: Allergen and Halal Info

- **Tool:** Gemini
- **What I asked:** I asked for help on how to structure my allergen and halal info feature inside the group project, how to let vendors pick dietary options when adding dishes, how to show badges and an allergen filter for students, and how to restrict edits in the database rules so only the shop owner can change their own items.
- **What AI suggested:** It gave me sample React code for the dietary badges, allergen filter checkboxes, vendor selection inputs, and an example security rule checking shop ownership.
- **What I changed:** I tailored the allergen choices and halal labels to fit our campus stalls, made sure my code merged cleanly alongside my groupmate's sold-out feature without breaking older menu items that don't have dietary tags yet, and tested allowed versus blocked updates in the Firebase Rules Playground.

## Feature 9: Favourites (2416015)

- Tool: Gemini
- What I asked for: Brainstorming and quick syntax/logic checks while implementing the Favourites feature (`users/{uid}/favourites`), toggling red favourite buttons on menu items across all vendors, and viewing saved dishes from a homepage button.
- What AI suggested: Offered initial ideas for structuring Firestore subcollection listeners, toggling states, and checking `isUser(uid)` security rule patterns.
- What I changed: Designed and implemented the Favourites feature across `src/features/favourites/` (`favouritesService.js`, `useFavourites.js`, `FavouriteButton.jsx`, and `FavouritesPage.jsx`), integrated the homepage button and menu card toggles across `App.jsx`, `HomePage.jsx`, `VendorPage.jsx`, `MenuList.jsx`, and `MenuItemCard.jsx` to fit existing hooks and styling, added the `users/{uid}/favourites` rule in `firestore.rules`, and manually tested everything in `npm run dev` before pushing to `feature-favourites`.
