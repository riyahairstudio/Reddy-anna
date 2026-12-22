# REDDY ANNA — GitHub-ready safe gaming starter

This is a static, browser-only starter for an original casual gaming site. It includes:
- Responsive landing page and game catalogue
- Points wallet using non-redeemable play points
- Original Sky Dash multiplier arcade mini-game
- Local activity history and daily play bonus
- Local admin page to enable/disable games and set a test balance

## Run locally
Open `index.html` in a browser. No build step is required.

## Publish with GitHub Pages
1. Create a new GitHub repository.
2. Upload `index.html`, `styles.css`, `app.js`, `admin.html`, and `admin.js`.
3. In **Settings → Pages**, select the deployment branch and root folder.
4. Save and open the Pages URL.

## Important limitations
This is a frontend starter, not a production backend. State is stored in the visitor's browser using `localStorage`. The admin page is not authenticated and is not secure. Do not use it to store personal information or operate a real service.

No real-money deposit, UPI/QR payment, withdrawal, betting, cash-out or redeemable prize functionality is included. The points have no monetary value. Sky Dash uses client-side random round results; the admin cannot set or manipulate individual outcomes.

Before any public production launch, commission a secure backend, authentication and authorization, database, server-side game logic, anti-abuse controls, privacy/security review, and qualified legal review for the jurisdictions where the service will be offered.
