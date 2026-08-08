# Pizza Yard — GitHub Pages Pizza Ordering Website

A static, mobile-friendly pizza ordering site for Saint Lucia.

## Files

- `index.html` — page structure and order form
- `style.css` — responsive design and animations
- `script.js` — pizza builder, pricing, validation, and Formspree submission

## 1. Connect email ordering with Formspree

This project uses Formspree because it works with a static GitHub Pages site and does not require PHP, Node.js, or a private server.

1. Create an account at https://formspree.io/
2. Create a new form.
3. Set the form's destination/notification email to the business owner's email address.
4. Formspree will give you an endpoint similar to:
   `https://formspree.io/f/xxxxxxxx`
5. Open `script.js`.
6. Find:

   `endpoint: "YOUR_EMAIL_SERVICE_ENDPOINT"`

7. Replace only the placeholder with your real Formspree endpoint, for example:

   `endpoint: "https://formspree.io/f/xxxxxxxx"`

### Where do I put the business email?

You normally put the business owner's email inside the Formspree dashboard as the form's destination/notification address. It does NOT need to be hard-coded into the website.

This is intentional: the public JavaScript contains no email password, SMTP password, or private API secret.

## 2. How automatic ordering works

The customer completes the pizza builder and customer details.

JavaScript calculates:

- Base price
- Number of selected toppings
- First 2 toppings included at $0 extra
- Every topping after the first 2 at $3
- Quantity
- Final total

When the customer clicks **Place Order**, the browser sends the form data directly to the Formspree endpoint with `fetch()`.

The customer does NOT get redirected to WhatsApp, SMS, or an email app.

After a successful response from Formspree, the site displays:

"ORDER RECEIVED! 🍕"

and shows the calculated total.

Formspree then sends the order notification to the business email configured in the Formspree dashboard.

## 3. GitHub Pages upload

1. Create a GitHub repository, e.g. `lucia-pizza`.
2. Upload:
   - `index.html`
   - `style.css`
   - `script.js`
3. Commit the files.
4. Open the repository's **Settings → Pages**.
5. Under the Pages build/deployment section, choose **Deploy from a branch**.
6. Select your main branch and `/ (root)`.
7. Save.
8. GitHub will publish the site at your GitHub Pages address.

No server, PHP, database, or Node.js runtime is required.

## 4. Customize the business

At the top of `script.js`, edit `CONFIG`:

- `businessName`
- `businessPhone`
- `sizes`
- `bases`
- `toppings`
- `menu`
- `extraToppingPrice`
- `includedToppings`
- `emailService.endpoint`

The phone number is currently `7121777`.

## 5. Test checklist

Before going live:

- [ ] Open the site on desktop.
- [ ] Open it on a phone.
- [ ] Test every pizza size.
- [ ] Confirm 1–2 toppings add no topping fee.
- [ ] Confirm 3 toppings adds $3.
- [ ] Confirm 4 toppings adds $6.
- [ ] Confirm 5 toppings adds $9.
- [ ] Confirm 6 toppings adds $12.
- [ ] Change quantity and confirm the total multiplies correctly.
- [ ] Test Pickup and confirm address is hidden.
- [ ] Test Delivery and confirm address appears and is required.
- [ ] Test invalid email.
- [ ] Test invalid/short phone number.
- [ ] Submit a real test order through Formspree.
- [ ] Confirm the business email receives the order.
- [ ] Confirm the email contains customer, pizza, toppings, pricing, quantity, fulfillment, address/instructions, and total.
- [ ] Confirm the customer remains on the site after submission.
- [ ] Confirm the success modal appears.
- [ ] Confirm a failed submission does not erase the order.
- [ ] Test the "Place Another Order" button.

## Important

The site cannot actually send email until the Formspree endpoint is configured. Do not publish the site expecting email delivery until that step is complete.

For production use, also verify your final Formspree plan's submission limits and spam protection settings.
