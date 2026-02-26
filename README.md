# INVENTRA — Inventory Management System

A professional, full-stack inventory management system with a dark industrial UI, Supabase backend, and optional Java Spring Boot API.

---

## 🗂 Project Structure

```
inventory-system/
├── index.html              # Main frontend entry point
├── css/
│   └── style.css           # All styles (dark theme)
├── js/
│   ├── icons.js            # SVG icon library
│   ├── supabase.js         # Supabase config + demo data
│   └── app.js              # All frontend logic
├── backend/                # Java Spring Boot API (optional)
│   ├── pom.xml
│   └── src/main/java/com/inventra/
│       ├── controller/     # REST endpoints
│       ├── model/          # JPA entities
│       ├── repository/     # Spring Data repos
│       ├── service/        # Business logic
│       ├── config/         # Security / JWT
│       └── dto/            # Request/Response objects
└── supabase-schema.sql     # SQL schema for Supabase
```

---

## ⚡ Quick Start (Frontend Only)

1. Open `index.html` in your browser
2. The app runs in **demo mode** — no database needed
3. Login credentials:
   - Admin: `admin@demo.com` / `admin123`
   - User: `user@demo.com` / `user123`

---

## 🔌 Connect Supabase

### Step 1 — Create a Supabase project
Go to [supabase.com](https://supabase.com) → New project

### Step 2 — Run the schema
In Supabase Dashboard → SQL Editor → paste and run `supabase-schema.sql`

### Step 3 — Configure the frontend
Edit `js/supabase.js`:
```js
const SUPABASE_CONFIG = {
  url: 'https://YOUR_PROJECT_REF.supabase.co',
  anonKey: 'YOUR_ANON_KEY',  // Settings > API > anon key
};
```

### Step 4 — Enable Auth
In Supabase Dashboard → Authentication → Enable Email/Password auth

---

## ☕ Java Spring Boot API (Optional)

Use this if you want a secure backend layer instead of direct Supabase REST calls.

### Prerequisites
- Java 17+
- Maven 3.8+
- PostgreSQL (Supabase)

### Configure
Edit `backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://db.YOUR_REF.supabase.co:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=YOUR_DB_PASSWORD
jwt.secret=your-secure-secret-key-min-32-chars
```

### Run
```bash
cd backend
mvn spring-boot:run
```

API available at `http://localhost:8080`

### Endpoints

| Method | Path | Role | Description |
|--------|------|------|-------------|
| POST | /api/auth/register | Public | Register user |
| POST | /api/auth/login | Public | Login + get JWT |
| GET | /api/products | Authenticated | List products |
| GET | /api/products/{id} | Authenticated | Get product |
| POST | /api/products | Admin | Create product |
| PUT | /api/products/{id} | Admin | Update product |
| DELETE | /api/products/{id} | Admin | Delete product |
| GET | /api/products/stats | Authenticated | Dashboard stats |
| GET | /api/products/low-stock | Authenticated | Low stock items |
| GET | /api/products/categories | Authenticated | All categories |

---

## 🔐 Roles

| Role | Permissions |
|------|-------------|
| **User** | View inventory, categories, suppliers, orders, reports |
| **Admin** | All user permissions + Create/Edit/Delete products, manage suppliers, users |

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Icons | SVG (no emojis, no icon fonts) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth or JWT (Spring Boot) |
| Backend | Java 17 + Spring Boot 3 + Spring Security |
| ORM | Spring Data JPA + Hibernate |
