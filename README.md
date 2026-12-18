# AFTERHOURS
Run: `npm install`, then `npm run dev`. Site: http://localhost:3000, dashboard: /owner
Images (Windows PowerShell, in the project folder): Copy-Item "C:\Users\disha\Desktop\.vscode\coding\AFTERHOUSE\data\*.webp" public\images\products\
Admin: .env.local is included with a starting login. Change it before deploying. It needs ADMIN_EMAIL, OWNER_PASSWORD and AUTH_SECRET (long random text), restart, then log in at /account.
Data: with no MONGODB_URI, data is saved to .data.json (local testing only). Before deploying, create a MongoDB Atlas cluster and set MONGODB_URI, then add all four variables in Vercel.
Test coupon: MIDNIGHT10.
Combos are separate items with their own stock.
Email (Gmail / SMTP via Nodemailer): set `SMTP_HOST` (default `smtp.gmail.com`), `SMTP_PORT` (default `465`), `SMTP_USER` (your Gmail address), `SMTP_PASS` (a Google App Password), and `EMAIL_FROM` in `.env.local` and Vercel to send order confirmations, status updates, and password reset links. Set `SITE_URL` to your deployed domain.
Newsletter sign-ups are saved in the database (`subs`).
Image upload: set `CLOUDINARY_URL` (from your Cloudinary dashboard) and use the file box when adding an item. Extra images make a swipe gallery.
Tests: `npx playwright install`, then `npm test`.
Razorpay payments: create keys at [razorpay.com](https://dashboard.razorpay.com), add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to `.env.local` and Vercel. Online payments (UPI, cards, net banking) create a Razorpay order on the server, open Razorpay Checkout in the browser, verify the HMAC signature and payment amount on the server, and then place the order. Cash on delivery remains available for India orders.
Not built: prices shown in USD on shop pages (only at checkout), swipe gallery needs extra images per product, full legal review of the draft policies.
Colours: in /owner, type colours in the Colours box of any product, separated by commas (for example Plum, Black). To show a different photo for a colour, write Black:image-name, using a file in public/images/products. Stock is shared across colours.
Stock by colour and size: in /owner, open 'Stock by colour and size' on a product (clothing has sizes; any product with colours has one box per colour). Saving sets the product total. After adding a new colour, save once, then set its stock.
Owner page: products are grouped by category. Use '+ Add a new <category> item' under a category, or '+ Add a new category' to start one (it appears in the shop automatically). For colours press '+ Add colour'; the image name is optional.
Info pages: edit the text in app/info/[slug]/page.tsx. Shipping, Returns, Privacy and Terms are drafts: have them reviewed before launch. Set CONTACT_EMAIL for the contact page. The FAQ lists UPI, card, net banking and cash on delivery; payments are still simulated until you add a real gateway.
Policies: set CONTACT_EMAIL, GRIEVANCE_OFFICER, BUSINESS_NAME, BUSINESS_ADDRESS, GSTIN and BUSINESS_CITY in .env.local; they appear on the Contact, Privacy and Terms pages. Check that processing time (1 to 2 working days), return window (7 days) and refund time (7 to 10 working days) match what you can really do, then have a lawyer review the policies.
