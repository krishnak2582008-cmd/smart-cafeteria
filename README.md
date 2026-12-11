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
    qr-placeholder.png    placeholder QR image
  README.md               this file
```

## 5. How to run locally
Double-click `index.html`. It opens in your browser. Chrome, Edge, Firefox and Safari all work. No installation needed.


## 6. Known limitations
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
