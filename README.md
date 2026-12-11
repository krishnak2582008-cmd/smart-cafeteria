# Smart Cafeteria: Queue Management System

**Less Waiting. More Time for Lunch.**

An educational prototype for a first-year B.Tech CSE (Cybersecurity) mini-project. It is **not** officially affiliated with any university or cafeteria.

## 1. Project description
Between 12:30 PM and 1:30 PM the college cafeteria billing counter has a long queue. Smart Cafeteria lets students take a digital token, see how many people are ahead, and get an estimated waiting time, so they lose less of their lunch break.

## 2. Features
- Home page with the problem, how tokens work, live queue statistics and buttons.
- Student dashboard: name, counter choice, token number, position, people ahead, estimated wait, cancel, recent history.
- Live queue tracking: now serving, next token, total waiting, active counters, estimated wait, progress bar, counter lanes, waiting-over-time chart, optional simulation.
- Admin dashboard (demo PIN): all tokens, call next, complete, cancel, add or deactivate counters, totals, average estimated wait, reset the demo queue, change sample values.
- Payment page (demonstration only): QR image area, UPI ID with copy button, amount field, "Pay Using UPI" button, scan instructions.
- About page, mobile menu, responsive layout.

## 3. Technology stack
HTML5, CSS3, vanilla JavaScript, localStorage. GitHub and GitHub Pages for free hosting. No frameworks, no build tools, no backend, no paid services.

## 4. Folder structure
```
smart-cafeteria/
  index.html              the whole website (all pages are sections inside it)
  style.css               colours, layout, animations
  script.js               all logic (settings are at the top)
  assets/
    qr-placeholder.png    placeholder QR image (replace it later)
  README.md               this file
```

## 5. How to run locally
Double-click `index.html`. It opens in your browser. Chrome, Edge, Firefox and Safari all work. No installation needed.

## 6. How to upload the files to GitHub
**Using the website (easiest):**
1. Sign in at github.com, click **+** (top right) then **New repository**.
2. Repository name: `smart-cafeteria`. Choose **Public**. Click **Create repository**.
3. On the next page click **uploading an existing file**.
4. Drag in `index.html`, `style.css`, `script.js`, `README.md` and the whole `assets` folder. (If your browser cannot drag folders, click **Add file, Create new file**, type `assets/` then upload the image after that, or use the Terminal method below.)
5. Click **Commit changes**.

**Using Terminal:**
```
cd path/to/smart-cafeteria
git init
git add .
git commit -m "Smart Cafeteria prototype"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/smart-cafeteria.git
git push -u origin main
```
Never put passwords, tokens or API keys in any file you upload.

## 7. How to enable GitHub Pages
1. Open your repository, then **Settings**.
2. Click **Pages** in the left menu.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*.
4. Choose branch **main** and folder **/ (root)**, then click **Save**.
5. Wait about 1 to 2 minutes. Your site will be at `https://YOUR-USERNAME.github.io/smart-cafeteria/`.

## 8. How to replace the QR placeholder
1. Take a screenshot or download of your own UPI QR code and crop it to a square.
2. Rename it `qr-placeholder.png` and replace the file inside the `assets` folder (keep the same name), **or** save it as `my-qr.png` in `assets` and change `QR_IMAGE` at the top of `script.js` to `'assets/my-qr.png'`.
3. Upload the changed file to GitHub again.

## 9. How to change the UPI ID and demo amount
Open `script.js`. At the very top you will see:
```js
var CONFIG = {
  ADMIN_DEMO_PIN: '1234',
  UPI_ID: 'yourname@upi',        // change this
  UPI_PAYEE_NAME: 'Smart Cafeteria (Demo)',
  DEMO_AMOUNT: 50,               // change this
  QR_IMAGE: 'assets/qr-placeholder.png',
  ...
};
```
Change `UPI_ID`, `UPI_PAYEE_NAME` and `DEMO_AMOUNT`, save, and upload again. Until you change `UPI_ID`, the Pay button only shows a reminder.

## 10. Known limitations
- Data is stored in each person's own browser. Two phones do **not** see the same queue. Real sharing needs a backend.
- The admin PIN is written in `script.js`, so it gives **no real security**. It only separates the admin screen for a demonstration.
- Waiting times use a simplified formula (Q divided by c times μ) with sample values, not real measurements.
- The payment page never verifies or records payments. "Pay Using UPI" only opens a UPI app on a phone. Do not use this site to collect real money.
- Clearing browser data erases the demo data. The "Reset all demo data" link in the footer does the same on purpose.

## Queue formulas used
- Q = students ahead, λ = arrivals per minute, μ = students served per counter per minute, c = active counters
- capacity = c × μ
- estimated waiting time = Q ÷ capacity, shown only if λ < capacity
- Otherwise the page says: "The queue may continue growing. A reliable waiting-time estimate is unavailable."
