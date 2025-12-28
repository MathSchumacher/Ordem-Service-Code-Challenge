# OrdemService - Order Management System

A full-stack order management system built with Node.js, Express, TypeScript, Mongoose, React, and Vite.

## 🚀 Features

### Backend
- **Authentication**: JWT-based registration and login
- **Order Management**: Full CRUD with state machine
- **State Transitions**: CREATED → ANALYSIS → COMPLETED (strict, no skipping)
- **Business Validations**: Services required, total > 0
- **Order History**: Audit log for all state changes
- **Real-time**: Socket.io integration
- **Statistics API**: Dashboard analytics
- **Testing**: Vitest unit tests for state logic

### Frontend
- **Premium Dark Theme**: Glassmorphism, gradients, animations
- **Dashboard**: Charts (Recharts), stats, recent orders
- **Orders Management**: List, filter, paginate, create, view details
- **State Timeline**: Visual order progression
- **Multi-step Forms**: Dynamic service addition
- **Responsive**: Mobile-friendly design

## 📋 Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

## 🛠️ Installation

### Backend

```bash
cd backend
npm install
```

Create `.env` file (or use the provided one):
```
PORT=3001
MONGODB_URI=mongodb://localhost:27017/ordem-service
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
```

Start development server:
```bash
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## 🧪 Testing

Run backend tests:
```bash
cd backend
npm test
```

## 📚 API Endpoints

### Auth
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - List orders (paginated, filterable)
- `GET /api/orders/:id` - Get order details with history
- `PATCH /api/orders/:id/advance` - Advance state
- `DELETE /api/orders/:id` - Soft delete
- `PATCH /api/orders/:id/services/:index` - Update service status

### Stats
- `GET /api/stats` - Dashboard statistics
- `GET /api/stats/recent` - Recent activity
- `GET /api/stats/period` - Daily stats

## 🎨 Tech Stack

### Backend
- Express.js
- TypeScript
- Mongoose (MongoDB)
- JWT Authentication
- Socket.io
- Vitest

### Frontend
- React 18
- Vite
- TypeScript
- React Router
- Framer Motion
- Recharts
- Axios

## 📁 Project Structure

```
├── backend/
│   ├── src/
│   │   ├── config/         # Database config
│   │   ├── controllers/    # Route handlers
│   │   ├── middlewares/    # Auth & validation
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express routes
│   │   ├── services/       # Business logic
│   │   └── types/          # TypeScript types
│   └── tests/              # Vitest tests
└── frontend/
    └── src/
        ├── components/     # Reusable UI
        ├── context/        # Auth context
        ├── hooks/          # Custom hooks
        ├── pages/          # Route pages
        ├── services/       # API calls
        └── types/          # TypeScript types
```

## ✨ Extra Features (Beyond Requirements)

1. **Order History/Audit Log** - Track all state changes
2. **Dashboard with Charts** - Visual analytics
3. **Service Status Tracking** - Mark individual services as done
4. **Real-time Updates** - Socket.io integration
5. **Premium UI** - Glassmorphism, animations, gradients
6. **Statistics API** - Revenue, completion rates, trends
7. **Responsive Design** - Works on all devices

## 👤 Author

Technical Challenge Implementation
