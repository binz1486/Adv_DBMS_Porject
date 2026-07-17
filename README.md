# Atmospheric Hazard Intelligence Engine (AHIE)

> Advanced DBMS course project — a full-stack air-quality intelligence platform with an AI agent that answers questions in plain English by querying the database directly.

## 📌 About

AHIE is a full-stack web application built for an Advanced Database Management Systems course. It follows a clean **MVC architecture** on the backend and ships with an integrated **AI agent** that translates natural-language questions into SQL queries using the Claude API's tool-use capability — so instead of writing SQL yourself, you can just ask.

## 🛠 Tech Stack

**Frontend**
![React](https://img.shields.io/badge/-React%2019-61DAFB?style=flat&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/-Vite-646CFF?style=flat&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/-Tailwind%20CSS%20v4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![React Router](https://img.shields.io/badge/-React%20Router-CA4245?style=flat&logo=reactrouter&logoColor=white)

- `recharts` for data visualization
- `axios` for API calls
- `jsPDF` + `jspdf-autotable` for exporting reports to PDF

**Backend**
![Node.js](https://img.shields.io/badge/-Node.js-339933?style=flat&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/-Express-000000?style=flat&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/-MySQL-4479A1?style=flat&logo=mysql&logoColor=white)

- MVC structure: `config/`, `controllers/`, `routes/`, `database/`
- `mysql2` for the database driver, `dotenv` for environment config, `cors` for cross-origin requests

**AI Layer**
- Claude API with tool-use, allowing natural-language questions to be converted into SQL queries against the live database

## 📂 Project Structure

```
Atmospheric_Hazard_Intelligence_Engine/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── database/
│   ├── routes/
│   └── server.js
└── frontend/
    ├── src/
    ├── public/
    └── vite.config.js
```

## 🚀 Getting Started

```bash
# Backend
cd Atmospheric_Hazard_Intelligence_Engine/backend
npm install
npm run dev

# Frontend (in a separate terminal)
cd Atmospheric_Hazard_Intelligence_Engine/frontend
npm install
npm run dev
```

You'll need a MySQL instance running and a `.env` file in `backend/` with your database credentials.

## 📊 Project Delivery

This project was delivered with a full 16-slide presentation covering system design, database schema, and the AI agent architecture.

## 👤 Author

**Binyameen (Binz)** — BS Computer Science, University of Narowal
[GitHub](https://github.com/binz1486) · [LinkedIn](https://linkedin.com/in/binz1486)
