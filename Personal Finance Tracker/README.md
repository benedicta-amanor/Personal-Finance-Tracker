# 💰 MonTrack — Personal Finance Tracker

A full-stack personal finance tracker with a **Java REST API** backend and a fully separated **HTML / CSS / JavaScript** frontend.

---

## 📁 Project Structure

```
personal-finance-tracker/
├── README.md
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/finance/
│       └── FinanceApp.java          ← Java HTTP server (port 8080)
└── frontend/
    ├── index.html                   ← Markup only — no inline CSS or JS
    ├── styles.css                   ← All styles (35 KB)
    └── app.js                       ← All JavaScript logic (57 KB)
```

---

## 🚀 Running the Backend

### Prerequisites
- Java 17+
- Maven 3.8+

```bash
cd backend
mvn clean package -q
java -jar target/student-finance-tracker-1.0-SNAPSHOT.jar
```

Server starts at **http://localhost:8080**

### REST Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/transactions` | List or add transactions |
| DELETE | `/api/transactions/{id}` | Delete a transaction |
| GET/POST | `/api/budgets` | List or set budgets |
| GET | `/api/summary` | Income, expenses, balance, by-category |

---

## 🌐 Running the Frontend

Open `frontend/index.html` in any browser:

```bash
# macOS
open frontend/index.html

# Linux
xdg-open frontend/index.html

# Or serve with Python
cd frontend && python3 -m http.server 3000
```

> **Demo mode:** The frontend works fully offline using sample data. Start the Java backend for live CRUD persistence.

---

## ✨ Features

| Tab | Description |
|-----|-------------|
| **Dashboard** | Income, expenses, balance, budget remaining, recent transactions, spending chart |
| **Transactions** | Add/delete/filter income & expenses |
| **Budgets** | Weekly / Monthly / Semester budget with auto-deduction |
| **Learn 📚** | 6 financial literacy articles with full-detail modals + daily tips |
| **Goals 🎯** | Savings goals with progress bars, deadlines & daily targets |
| **Split Bill 🧾** | Split any bill between friends, auto-add your share to expenses |
| **Health Score ❤️** | 5-factor financial health score (0–100) with letter grade and history |
| **AI Coach 🤖** | Claude-powered chat that knows your real spending data |
| **🔔 Notifications** | Smart alerts — 50% / 80% / over-budget, top category, savings rate |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 17, `com.sun.net.httpserver`, JSON Simple |
| Frontend HTML | Semantic HTML5 — zero frameworks |
| Frontend CSS | Pure CSS3 with custom properties, grid, animations |
| Frontend JS | Vanilla ES2020+ — zero dependencies |
| AI | Anthropic Claude API (`claude-sonnet-4-20250514`) |
| Build | Apache Maven |
| Fonts | Syne + DM Mono (Google Fonts) |
