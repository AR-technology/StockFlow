# StockFlow — Product & Inventory Management System

A full-stack web application for businesses, retailers, and wholesalers to manage product inventory, track customers, record sales and invoices, monitor expenses, and visualize financial analytics — powered by React, Express, and Supabase.

---

## 🚀 Features

- **Dashboard**: Quick metrics on total revenue, current stock units, and active clients with interactive sales trend graphs (Today, Week, Month, Year, Lifetime).
- **Inventory Management**: Add, update, and delete products with pricing, stock counts, descriptions, categories, and product images.
- **Customer Management**: Maintain customer contact details, addresses, and purchase records (only Contact Person is required).
- **Invoicing & Sales**: Create and print invoices for either new or existing customers, with automatic stock deduction upon sale completion.
- **Financial Analytics**: Analysis of income, expenses, and net profit with comparative charts.
- **Responsive UI & Dark Mode**: Modern interface built with Tailwind CSS with light/dark mode support.

---

## 🛠 Tech Stack

### Frontend
- **Framework**: [React](https://react.dev/) + [Vite](https://vite.dev/)
- **Routing**: [React Router](https://reactrouter.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **HTTP Client**: [Axios](https://axios-http.com/)

### Backend & Database
- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL via `@supabase/supabase-js`)
- **Utilities**: `cors`, `dotenv`, `nodemon`

---

## 📦 Getting Started

### 1. Prerequisites
- **Node.js** (v18 or newer recommended)
- A **Supabase** project

### 2. Supabase Database Setup
1. Open your **Supabase Dashboard → SQL Editor → New query**.
2. Paste and run the contents of `supabase_schema.sql`.
   This creates the `users`, `customers`, `products`, `invoices`, and `expenses` tables and inserts sample seed data.

### 3. Server Setup (`server/`)
1. Install dependencies:
   ```bash
   cd server
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `server/.env` with your Supabase Project URL and Secret (`service_role`) key:
   ```env
   PORT=3001
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   ```

### 4. Client Setup (`client/`)
```bash
cd client
npm install
```

### 5. Run the App
From `stock-managment-system/`:
```bash
./start.sh
```
Or run them in separate terminals:
- Backend: `cd server && npm run dev` (`http://localhost:3001`)
- Frontend: `cd client && npm run dev` (`http://localhost:5173`)

Open **http://localhost:5173** in your browser.

---

## 🔐 Default Credentials

- **Username**: `admin`
- **Password**: `admin`

*(Credentials can be updated in the `users` table in Supabase).*

---

## 📁 Project Structure

```text
stock-managment-system/
├── client/                 # React + Vite frontend
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # Reusable UI components (Sidebar, etc.)
│   │   ├── AddClient.jsx   # Customer registration page
│   │   ├── AddProduct.jsx  # Product creation page
│   │   ├── Analytics.jsx   # Financial analytics & profit/loss charts
│   │   ├── Customers.jsx   # Customer management cards & edit modal
│   │   ├── Dashboard.jsx   # Main overview dashboard
│   │   ├── Inventory.jsx   # Product inventory grid & controls
│   │   ├── Invoices.jsx    # Invoice generator & sale checkout
│   │   ├── Login.jsx       # Authentication page
│   │   └── main.jsx        # App entrypoint
│   └── package.json
├── server/                 # Express backend API
│   ├── index.js            # API endpoints
│   ├── supabaseClient.js   # Supabase client setup
│   ├── .env.example        # Environment variable template
│   └── package.json
├── supabase_schema.sql     # PostgreSQL schema & seed data for Supabase
├── start.sh                # Starts both server and client
├── .gitignore              # Unified root gitignore
└── README.md               # Project documentation
```

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
