# FinTrack - Finance Dashboard

A personal finance dashboard built using HTML, CSS, and vanilla JavaScript. Made for tracking income, expenses and seeing where your money goes.

## What it does

- **Dashboard** - shows total balance, income and expenses. Has a balance trend chart and a category pie chart
- **Transactions** - full list of all transactions with search, filter by type/category, and sorting. You can add, edit and delete transactions (admin only)
- **Insights** - shows stuff like highest spending category, how this month compares to last month, average transaction size, and your savings rate
- **Role switching** - theres a dropdown in the sidebar to switch between Admin and Viewer. Viewer cant add/edit/delete anything

## Tech used

- HTML, CSS, JavaScript (no frameworks)
- Chart.js for the charts
- localStorage for saving data

## How to run

Just open index.html in a browser. No setup needed.

Or if you want to use a local server:
```
python3 -m http.server 8000
```

## Files

- `index.html` - main page structure
- `styles.css` - all the styling (dark theme)
- `data.js` - sample transaction data
- `app.js` - all the logic (charts, filtering, CRUD etc)

## Features covered

1. Dashboard with summary cards + charts
2. Transaction list with search, filter, sort
3. Add/Edit/Delete transactions (CRUD)
4. Role based UI (admin vs viewer)
5. Financial insights with charts
6. State management using a central state object
7. Data saved to localStorage
8. Responsive design (works on mobile too)
9. Dark theme
10. Empty state handling
