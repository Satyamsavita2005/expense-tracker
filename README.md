# Expense Tracker

A personal expense tracker with categories (Food, Travel, Gym, Study,
Shopping, Bills, Other) and a monthly summary that shows total spending
and a per-category breakdown with bars.

## Tech stack

- **Frontend:** HTML, CSS, vanilla JavaScript (no build step)
- **Backend:** Node.js + Express (REST API)
- **Storage:** a local `data.json` file (simple JSON-file storage, no database needed)

## How to run

```bash
npm install
npm start
```

Then open http://localhost:3002 in your browser.
(Set a different port with `PORT=4000 npm start`.)

## API endpoints

| Method | Endpoint                  | Description                                |
|--------|---------------------------|--------------------------------------------|
| GET    | `/api/expenses?month=YYYY-MM` | List expenses, optionally by month     |
| POST   | `/api/expenses`           | Add an expense (JSON body, validated)      |
| DELETE | `/api/expenses/:id`       | Delete one expense                         |
| GET    | `/api/summary?month=YYYY-MM`  | Monthly total + total per category     |

Example request body for `POST /api/expenses`:

```json
{ "title": "Protein shake", "amount": 150, "category": "Gym", "date": "2026-12-22" }
```

## Project structure

```
expense-tracker/
├── server.js        # Express server + REST API
├── package.json
├── data.json        # created automatically on first expense
└── public/          # frontend (index.html, style.css, app.js)
```

## What I learned

- CRUD operations and input validation in Express
- Query parameters for filtering (`?month=`)
- Aggregating data (totals per category) on the server
- Rendering dynamic lists and charts (CSS bars) from API data
