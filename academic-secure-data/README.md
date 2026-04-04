# 🎓 Academic Secure Data System

A full-stack MERN (MongoDB, Express, React, Node.js) web application for managing academic data with role-based access control.

---

## 📋 Features

- **4 Roles**: Admin, HOD, Staff, Student
- **JWT Authentication** with bcrypt password hashing
- **Role-based Access Control** (protected routes)
- **Time-based Access**: HOD sets individual edit deadlines per staff member
- **Dynamic Fields**: Add custom columns/rows to student data
- **Hall Ticket PDF Upload/Download**
- **Viva Voce Management**
- **Academic Results** (8 semesters)
- **SGPA Bar Chart** for students
- **Rate Limiting & MongoDB Injection Protection**

---

## 🗂️ Folder Structure

```
academic-secure-data/
├── backend/
│   ├── config/db.js
│   ├── middleware/auth.js, rateLimiter.js
│   ├── models/User.js, StudentData.js, Deadline.js
│   ├── routes/auth.js, admin.js, hod.js, staff.js, student.js
│   ├── uploads/          ← Hall ticket PDFs stored here
│   ├── server.js
│   ├── seed.js
│   └── .env
└── frontend/
    ├── src/
    │   ├── api/axios.js
    │   ├── components/Sidebar.jsx, Layout.jsx, ProtectedRoute.jsx
    │   ├── context/AuthContext.jsx
    │   └── pages/
    │       ├── admin/Dashboard.jsx, ManageUsers.jsx
    │       ├── hod/Dashboard.jsx, ManageStaff.jsx, ManageStudents.jsx, Deadlines.jsx
    │       ├── staff/Dashboard.jsx, ManageStudents.jsx
    │       └── student/Dashboard.jsx, AcademicResult.jsx, HallTicket.jsx, VivaVoce.jsx, Profile.jsx
    └── ...
```

---

## ⚙️ Prerequisites

- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm

---

## 🚀 Setup Instructions

### 1. Backend

```bash
cd backend
npm install
```

Edit `.env` file:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/academic_secure_data
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

Run the seed file (loads sample data):
```bash
npm run seed
```

Start backend:
```bash
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: http://localhost:3000
Backend runs on: http://localhost:5000

---

## 🔑 Sample Login Credentials (after seeding)

| Role    | Email                   | Password     |
|---------|-------------------------|--------------|
| Admin   | admin@asd.edu           | Admin@123    |
| HOD ECE | hod.ece@asd.edu         | Hod@123      |
| HOD CSE | hod.cse@asd.edu         | Hod@123      |
| Staff   | staff1.ece@asd.edu      | Staff@123    |
| Student | arun@asd.edu            | Student@123  |

---

## 🛡️ Security Features

- ✅ Password hashing (bcryptjs)
- ✅ JWT token authentication
- ✅ Role-based access control middleware
- ✅ Protected frontend routes
- ✅ Time-based staff edit access (HOD-set deadline)
- ✅ Input validation
- ✅ MongoDB injection protection (express-mongo-sanitize)
- ✅ Rate limiting (express-rate-limit)
- ✅ Environment variables (.env)
- ✅ Helmet security headers

---

## 🏫 Supported Departments

ECE, CSE, MECH, EEE, CIVIL, IT, AIDS, AIML

---

## 📡 API Endpoints

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | All roles |
| GET | /api/admin/dashboard | Admin |
| GET/POST/PUT/DELETE | /api/admin/users | Admin |
| GET/PUT | /api/hod/profile | HOD |
| GET/PUT | /api/hod/staff/:id | HOD |
| POST | /api/hod/deadline | HOD |
| GET/PUT | /api/hod/students/:id/data | HOD |
| GET/PUT | /api/staff/students/:id/data | Staff (deadline enforced) |
| POST | /api/staff/students/:id/viva | Staff (deadline enforced) |
| POST | /api/staff/students/:id/hallticket | Staff (deadline enforced) |
| GET | /api/student/dashboard | Student |
| GET | /api/student/hallticket/download | Student |

---

## 🎨 Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS + React Router + Recharts
- **Backend**: Express.js + Node.js
- **Database**: MongoDB + Mongoose
- **Auth**: JWT + bcryptjs
- **File Upload**: Multer (PDF)
