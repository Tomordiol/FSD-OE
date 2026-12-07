# E-Waste Connect – Smart E-Waste Collection Management Platform

> **Tagline:** *"Recycle Responsibly. Build a Greener Future."*

E-Waste Connect is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built for an academic Open-Ended Experiment in Full Stack Development. It connects citizens with authorized electronic waste collection centres, streamlines doorstep pickup scheduling, provides role-based operational dashboards, and maintains permanent audit records of completed recycling activities.

---

## Table of Contents

1. [Problem Statement & Objectives](#problem-statement--objectives)
2. [Technology Stack](#technology-stack)
3. [Key Features & User Roles](#key-features--user-roles)
4. [MongoDB Database Schema](#mongodb-database-schema)
5. [Project Folder Structure](#project-folder-structure)
6. [Installation & Setup](#installation--setup)
7. [Environment Variables](#environment-variables)
8. [Running Backend, Seeder & Frontend](#running-backend-seeder--frontend)
9. [Demo Login Credentials](#demo-login-credentials)
10. [REST API Endpoint Documentation](#rest-api-endpoint-documentation)
11. [Postman Testing Instructions](#postman-testing-instructions)

---

## Problem Statement & Objectives

### Problem Statement
Rapid growth in consumer electronics has led to massive volumes of obsolete smartphones, laptops, batteries, and home appliances. Many citizens lack awareness of authorized disposal facilities, resulting in toxic heavy metals entering landfills and informal scrap burning.

### Project Objectives
- Connect citizens with verified, active e-waste collection centres searchable by city, PIN code, and accepted category.
- Enable citizens to submit structured pickup requests and track real-time status transitions.
- Provide collection centre staff with dedicated tools to accept/reject requests, schedule pickups, and finalize collections.
- Equip administrators with user management, facility CRUD, request filtering, visual analytics, and permanent collection audit records.
- Enforce security using bcrypt password hashing, JWT authentication, role-based authorization middleware, and server-side validation via `express-validator`.

---

## Technology Stack

- **Frontend:** React.js (Vite), HTML5, CSS3, Tailwind CSS, JavaScript (ES6+), React Router DOM, Axios, Recharts, Lucide Icons
- **Backend:** Node.js, Express.js, REST API, Express Validator, JSON Web Tokens (JWT), bcrypt.js, CORS, dotenv
- **Database:** MongoDB with Mongoose ODM
- **Testing & Verification:** Postman (API testing) & MongoDB Compass (database inspection)

---

## Key Features & User Roles

### 1. Citizen
- Register and log in securely with JWT session management.
- Discover active collection centres by city, PIN code, or e-waste category.
- Submit pickup requests (`Mobile`, `Laptop`, `Desktop`, `Television`, `Battery`, `Printer`, `Refrigerator`, `Other`).
- View dashboard metrics (Total, Pending, Accepted, Completed).
- Track request timelines with status history and staff remarks.
- Cancel requests that are still `Pending`.
- View permanent collection history and update profile details.

### 2. Collection Centre Staff
- Log in with authorized staff credentials tied to an assigned centre.
- View incoming requests strictly scoped to their assigned collection centre.
- Inspect citizen contact details, pickup address, and item condition.
- Accept or reject `Pending` requests with remarks.
- Advance accepted requests through `Pickup Scheduled` -> `Collected` -> `Completed`.
- Automatically generate immutable `CollectionRecord` documents upon completion.

### 3. Admin
- View platform-wide KPIs: Citizens, Centres, Total Requests, Pending Requests, Completed Collections, and Total Electronic Items Collected.
- Interactive charts: Monthly collection statistics, Requests by category, and Status distribution.
- Manage citizens and provision/assign staff accounts.
- Create, edit, activate, deactivate, or delete collection centres.
- Filter all requests by status, date range, city, and keyword.
- Monitor staff activity and inspect complete collection records.

---

## MongoDB Database Schema

| Collection | Model | Key Fields & Relationships |
|---|---|---|
| `users` | `User` | `name`, `email` (unique), `password` (bcrypt hashed, `select: false`), `phone`, `address`, `city`, `pinCode`, `role` (`admin` \| `citizen` \| `staff`), `assignedCentre` (ref `CollectionCentre`), `isActive`, `createdAt` |
| `collectioncentres` | `CollectionCentre` | `centreName`, `centreId` (unique), `address`, `city`, `pinCode`, `contactNumber`, `email`, `operatingHours`, `acceptedCategories`, `status` (`Active` \| `Inactive`), `createdAt` |
| `collectionrequests` | `CollectionRequest` | `requestId` (unique), `citizenId` (ref `User`), `centreId` (ref `CollectionCentre`), `itemType`, `itemName`, `quantity`, `condition`, `pickupAddress`, `city`, `pinCode`, `preferredDate`, `description`, `status`, `assignedStaff` (ref `User`), `remarks`, `createdAt`, `updatedAt` |
| `collectionrecords` | `CollectionRecord` | `recordId` (unique), `requestId` (ref `CollectionRequest`, unique to prevent duplicates), `citizenId`, `centreId`, `staffId`, `itemType`, `itemName`, `quantity`, `collectionDate`, `completionDate`, `finalStatus` (`Completed`), `remarks` |
| `statushistories` | `StatusHistory` | `requestId` (ref `CollectionRequest`), `updatedBy` (ref `User`), `previousStatus`, `newStatus`, `remarks`, `timestamp` |

---

## Project Folder Structure

```text
ewaste-connect/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── centreController.js
│   │   ├── citizenController.js
│   │   └── staffController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── loggerMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/
│   │   ├── CollectionCentre.js
│   │   ├── CollectionRecord.js
│   │   ├── CollectionRequest.js
│   │   ├── StatusHistory.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── centreRoutes.js
│   │   ├── citizenRoutes.js
│   │   └── staffRoutes.js
│   ├── utils/
│   │   ├── constants.js
│   │   ├── idGenerator.js
│   │   ├── seeder.js
│   │   └── statusTransitions.js
│   ├── validators/
│   │   ├── authValidator.js
│   │   ├── centreValidator.js
│   │   ├── requestValidator.js
│   │   └── userValidator.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── dashboards/
│   │   │   ├── admin/
│   │   │   ├── citizen/
│   │   │   └── staff/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── postman/
│   ├── E-Waste-Connect.postman_collection.json
│   └── E-Waste-Connect.postman_environment.json
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (Community Server running locally on port `27017` or a MongoDB Atlas URI)
- **MongoDB Compass** (optional, for inspecting collections)
- **Postman** (optional, for running the API collection)

### 1. Install Dependencies

```bash
# Install backend dependencies
cd ewaste-connect/backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and verify values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/ewaste_connect
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Optional frontend variable (`frontend/.env.example`):

```env
VITE_API_URL=http://localhost:5000/api
```

### MongoDB use case

The backend stores the application workflow in MongoDB through Mongoose. The default local database is `ewaste_connect`; set `MONGO_URI` to an Atlas connection string or another MongoDB URI to use a different database. Once the backend starts, MongoDB Compass will show these collections after records are created:

- `users` — registered citizens and provisioned staff/admin accounts (passwords are bcrypt-hashed).
- `collectioncentres` — centre locations, accepted item categories, and active state.
- `collectionrequests` — pickup requests and their current status.
- `statushistories` — each request status transition and the account that made it.
- `collectionrecords` — completed pickups retained as permanent records.

Creating a pickup request writes the request and its initial status history. Staff status updates append history, and completing a collected request creates a collection record. The API health endpoint (`GET /api/health`) reports `database: connected` only when MongoDB is ready; the server does not listen until the initial database connection succeeds.

---

## Running Backend, Seeder & Frontend

### 1. Seed Sample Data into MongoDB

```bash
cd ewaste-connect/backend
npm run seed
```

**Warning:** the demo seeder deletes existing documents from all five application collections before inserting its sample dataset. Use it only with a development/demo database.

This populates:
- **6** Collection Centres (5 Active, 1 Inactive)
- **5** Citizens
- **3** Collection Centre Staff members
- **1** Admin account
- **12** Sample Collection Requests across all 7 statuses
- Full `StatusHistory` logs and permanent `CollectionRecord` documents

### 2. Start Backend Server

```bash
cd ewaste-connect/backend
npm run dev
```

The API runs at `http://localhost:5000`.

### 3. Start Frontend Application

```bash
cd ewaste-connect/frontend
npm run dev
```

The React app opens at `http://localhost:5173`.

---

## Demo Login Credentials

All seeded passwords are securely hashed with `bcrypt` before insertion.

| Role | Email | Password | Assigned Centre |
|---|---|---|---|
| **Admin** | `admin@ewasteconnect.in` | `Admin@1234` | All Centres |
| **Staff 1** | `staff1@ewasteconnect.in` | `Staff@1234` | GreenTech E-Waste Hub Bengaluru |
| **Staff 2** | `staff2@ewasteconnect.in` | `Staff@1234` | EcoCycle Mumbai Recovery Centre |
| **Staff 3** | `staff3@ewasteconnect.in` | `Staff@1234` | CleanEarth Delhi Recycling Point |
| **Citizen 1** | `citizen1@ewasteconnect.in` | `Citizen@1234` | — |
| **Citizen 2** | `citizen2@ewasteconnect.in` | `Citizen@1234` | — |

---

## REST API Endpoint Documentation

### Authentication (`/api/auth`)
- `POST /api/auth/register` – Register a new citizen account
- `POST /api/auth/login` – Authenticate and receive JWT token
- `GET /api/auth/me` – Fetch authenticated user details (Bearer token)

### Citizens (`/api/citizens` — Role: `citizen`)
- `GET /api/citizens/profile` – Get citizen profile
- `PUT /api/citizens/profile` – Update citizen profile
- `GET /api/citizens/requests` – List citizen requests, stats, and completed records
- `GET /api/citizens/requests/:id` – Get request details and status timeline
- `POST /api/citizens/requests` – Submit a new e-waste collection request
- `PUT /api/citizens/requests/:id/cancel` – Cancel a `Pending` request

### Collection Centres (`/api/centres`)
- `GET /api/centres` – Public list with `search`, `city`, `pinCode`, `category`, `status` query filters
- `GET /api/centres/:id` – Get single centre details
- `POST /api/centres` – Add new centre (`admin` only)
- `PUT /api/centres/:id` – Update centre (`admin` only)
- `DELETE /api/centres/:id` – Delete centre or deactivate if history exists (`admin` only)

### Staff (`/api/staff` — Role: `staff`)
- `GET /api/staff/requests` – View requests assigned to staff's centre
- `GET /api/staff/requests/:id` – View request details & status history
- `PUT /api/staff/requests/:id/accept` – Accept a `Pending` request
- `PUT /api/staff/requests/:id/reject` – Reject a `Pending` request with remarks
- `PUT /api/staff/requests/:id/status` – Advance status (`Pickup Scheduled`, `Collected`, `Completed`)
- `GET /api/staff/records` – View permanent completed records for staff's centre

### Admin (`/api/admin` — Role: `admin`)
- `GET /api/admin/dashboard` – Overall KPIs and recent requests
- `GET /api/admin/users` – List/search users
- `POST /api/admin/users` – Create staff/admin/citizen user
- `PUT /api/admin/users/:id` – Update user role, assigned centre, or active state
- `DELETE /api/admin/users/:id` – Delete or deactivate user
- `GET /api/admin/requests` – View & filter all requests
- `GET /api/admin/requests/:id` – Inspect request & status timeline
- `GET /api/admin/records` – View all permanent collection records
- `GET /api/admin/statistics` – Aggregated data for charts and staff activity monitoring

---

## Postman Testing Instructions

1. Open **Postman** and import:
   - `postman/E-Waste-Connect.postman_collection.json`
   - `postman/E-Waste-Connect.postman_environment.json`
2. Select **E-Waste Connect Local Environment** in the top-right dropdown (`baseUrl = http://localhost:5000`).
3. Ensure your backend server is running and seeded (`npm run seed` and `npm run dev`).
4. Run requests in order:
   - **API and MongoDB Health** verifies the server and database are ready.
   - **Citizen Login** (or **Citizen Registration**) automatically saves `{{citizenToken}}` in the selected environment.
   - **Get All Active Collection Centres** saves `{{centreId}}`.
   - **Create E-Waste Collection Request** saves `{{requestId}}`.
   - **Staff Login** saves `{{staffToken}}` so you can accept and advance `{{requestId}}` to `Completed`.
   - **Admin Login** saves `{{adminToken}}` to test dashboard stats, analytics, and centre CRUD (`POST`, `PUT`, `DELETE`).
   - **Get MongoDB Collection Records** checks the completed collection records persisted by the staff workflow.
   - Run the included **Validation Error** requests to verify `400 Bad Request` responses from `express-validator`.

The collection stores generated tokens and MongoDB document IDs in the active Postman environment, so select the imported **E-Waste Connect Local Environment** before running the workflow.
