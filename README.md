# Streamlined MERN CRUD Assessment (Synapse Docs)

A beautiful, functional, and self-contained **MERN Stack** (MongoDB, Express, React, Node.js) application designed for a **1-hour coding assessment**. It implements complete CRUD operations using **Mongoose** with real-time statistics, filtering, search, and sorting.

It offers two ways to inspect the database operations:
1.  **Sleek Web Dashboard (React + Express + MongoDB)**: A modern dark-themed interactive UI.
2.  **Standalone CLI Test Script (`test-db.js`)**: An automated script executing a complete Mongoose CRUD lifecycle in a single command, ideal for immediate grading.

---

## 📂 Project Directory Structure

```
Task 2/
├── backend/
│   ├── models/Document.js   # Mongoose Schema & Model with indices & validations
│   ├── server.js            # Express API, DB connection, & CRUD endpoints
│   ├── test-db.js           # Independent Mongoose CLI test script
│   ├── .env                 # Environment config (Port & MongoDB URI)
│   └── package.json         # Simple dependencies (express, mongoose, cors, dotenv)
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Elegant all-in-one React client dashboard
│   │   ├── index.css        # Premium custom responsive dark theme CSS
│   │   └── main.jsx         # React DOM bootstrapper
│   ├── package.json         # Vite-React configuration
│   └── vite.config.js
└── README.md                # Fast setup and run guide (this file)
```

---

## ⚡ Quick Start Instructions

### Prerequisites
Make sure you have **Node.js** (v18+) and **MongoDB** installed and running on your system.

### Step 1: Run the Standalone Mongoose CRUD Test Script (Grading-friendly)
To verify that Mongoose connects and operates successfully without running any server or UI, you can run the test script.
1. Open a terminal in the `backend` directory:
   ```bash
   npm run test-db
   ```
2. The script will connect to the database, perform a complete **Create ➔ Read ➔ Update ➔ Delete** lifecycle, output colored log verification for each step, and close the database connection.

---

### Step 2: Start the MERN Web Application

#### 🟢 1. Start the Backend Server
1. Navigate to the `backend` directory.
2. Start the dev server with Nodemon:
   ```bash
   npm run dev
   ```
   *The server runs at: `http://localhost:5000`*

#### 🔵 2. Start the Frontend React Client
1. Navigate to the `frontend` directory.
2. Start the Vite React app:
   ```bash
   npm run dev
   ```
   *The dashboard will be available at: `http://localhost:5173` (or check terminal output for local port)*

---

## 📝 Mongoose CRUD Code Walkthrough

Below are the exact Mongoose queries used in the code to satisfy the core assessment requirements. They are implemented in `backend/server.js` and `backend/test-db.js`.

### 1. INSERT (Create Document)
Uses the Mongoose Model instantiated constructor combined with `.save()` to insert a new document. Schema rules and validations are automatically enforced during this operation.
```javascript
import Document from './models/Document.js';

// Inside Express router:
const newDocument = new Document({
  title: 'Project Kickoff',
  content: 'Plan and allocate initial resources.',
  category: 'Work',
  status: 'Draft',
  priority: 'High',
  tags: ['MERN', 'setup']
});

const savedDoc = await newDocument.save();
```

### 2. FETCH (Read Documents)
Demonstrates query operations using `.find()` for lists and `.findById()` for single item queries.
*   **Fetch All with Filters & Text Search:**
    ```javascript
    // Fetch all documents matching a filter (e.g. search keyword, category, status)
    // Sorted by creation time (newest first)
    const filter = { category: 'Work' };
    const documents = await Document.find(filter).sort({ createdAt: -1 });
    ```
*   **Fetch Single Document:**
    ```javascript
    const document = await Document.findById(req.params.id);
    ```

### 3. UPDATE (Modify Document)
Uses `.findByIdAndUpdate()` to locate and modify a document by its primary key. The `{ new: true, runValidators: true }` flags ensure the returned object is the updated version and all schema-defined validation triggers are executed.
```javascript
const updatedDocument = await Document.findByIdAndUpdate(
  req.params.id,
  { 
    status: 'Published',
    priority: 'High' 
  },
  { new: true, runValidators: true }
);
```

### 4. DELETE (Remove Document)
Uses `.findByIdAndDelete()` to locate and safely remove the record from MongoDB.
```javascript
const deletedDocument = await Document.findByIdAndDelete(req.params.id);
```

---

## ✨ Design Features (Aesthetics)
- **Glassmorphism Overlay**: Dashboard components utilize subtle transluscent background blends (`backdrop-filter`) and light-scattering border definitions for a modern look.
- **Micro-Animations**: Hover animations on document cards, buttons, filter chips, and forms.
- **Dynamic Stats Header**: Calculates total, published, draft, and archived counts dynamically from the live database.
- **Interactive Toasts**: Custom, self-dismissing status alerts for every API call.
