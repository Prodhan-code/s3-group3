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

## Feature 7: Rating and Promotion

- **Tool:** Claude
- **What I asked for:** Help building my feature, Ratings & Reviews. After an order is collected, a student can give 1–5 stars and a short review, stored in a Firestore `reviews` collection. Only the student who collected the order can review it, and only once per order. I also asked for the Firestore security rules for it, a styled form component, where to add it in the app, and how to work on my own Git branch without touching teammates' work, and, after a teammate's suggestion, a vendor view vendors see their customers' reviews and an overall rating, reviews visible to students on thevendor page, and the rating shown on the vendor cards on the home page.
- **What AI suggested:**
    - *Kept:* using the order ID as the review's document ID
    (`reviews/{orderId}`), so a second review for the same order can't exist.I also kept the rules that allow creating reviews only (no edits or deletes), check the rating is 1–5 and the comment is at most 200 characters, and use a server timestamp. For the overall rating I kept the idea of calculating the average with Firestore when the page loads, rather than storing it on the vendor document.
  - *Changed:* I added my rules as one new `match /reviews/{orderId}` block and didn't edit anyone else's rules. My code lives in `src/features/ratings_reviews/`, with its own CSS file, to follow the group's structure. For the vendor view, I only added one component to `DashboardPage.jsx` and one to `VendorPage.jsx`, and saved `vendorId` on each review so vendors can list their own.
  - *Rejected:* storing the average rating on the vendor document, because our rules only let the owner or an admin edit it, so students couldn't update it without changing my teammates' rules. I also rejected changing order statuses from the student side, because our rules already let only the vendor do that.
- **What I changed:** Claude's first version guessed that the order owner field was `userId` and the status was `collected` in lowercase. Our project actually uses `studentUid` and `Collected`. I caught it by sharing our existing Firestore rules and `OrdersPage.jsx`, and Claude updated the component and the rules. I then tested by posting a review on a collected order and checking that it saved in Firestore. Another one, for the overall vendor rating, Claude first used Firestore's `getAggregateFromServer` with `average("rating")`  It failed in our project with "The query requires an index", so the badge showed nothing. I found it in the browser console and told Claude, which rewrote the component to read the vendor's reviews and calculate the average in the browser. That needs no index, so it works for the whole group without changing the Firebase project.