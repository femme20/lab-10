# VVANS Eyewear E-Commerce (NestJS + PostgreSQL + TypeORM + JWT Auth & RBAC)

This project combines the **VVANS Eyewear E-Commerce** storefront with **NestJS**, **PostgreSQL**, **TypeORM**, and **JWT Access/Refresh Authentication & Role-Based Access Control (RBAC)**.

## Database & ORM (`src/common/entities.ts`)
- **`users`**: Registered customers and admins (`UserEntity`)
- **`products`**: Eyewear product catalog (`ProductEntity`)
- **`cart_items`**: Persistent per-user shopping cart items (`CartItemEntity`)
- **`orders`**: Placed customer orders with shipping & line items (`OrderEntity`)
- **`reviews`**: Customer product reviews (`ReviewEntity`)
- **`refresh_sessions`**: Active JWT refresh token sessions (`RefreshSessionEntity`)

## Roles (`src/common/roles.ts`)
- **`Role.ADMIN`** (`admin`): Full access, including adding new eyewear products (`POST /api/products`) and viewing all customer orders (`GET /api/orders/all`).
- **`Role.CUSTOMER`** (`customer`): Can browse public catalog/reviews, manage their cart, place orders, view their own order history, and post reviews.

## Demo Accounts (Seeded automatically on startup)
- **Admin:** `admin@vvans.test` / `Admin@12345`
- **Customer:** `customer@vvans.test` / `Customer@12345`

## Setup & Run
1. Create a PostgreSQL database named `nest_ecommerce` in pgAdmin.
2. Run:
   ```bash
   npm install
   npm run setup:env
   npm run start:dev
   ```
3. Open `http://localhost:3005` in your browser.
