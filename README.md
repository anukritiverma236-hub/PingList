# PingList

**A little more organised, a little less overwhelmed.**

[Live Demo](https://ping-list.vercel.app/)

A personal productivity application built using the MERN stack, designed to bring everyday planning, task management and habit tracking into one workspace.

## Features

- **Task Management** – Create, organise, prioritise and track tasks.
- **Notes & Checklists** – Manage notes and everyday to-do lists.
- **Routines** – Create and manage daily routines.
- **Habit Tracker** – Track habits, consistency and streaks.
- **Focus Mode** – Record and monitor focus sessions.
- **Productivity Insights** – View productivity statistics and trends.
- **Daily Journal** – Record daily reflections and activities.
- **Authentication** – Secure registration, login and password management.

## Tech Stack

- **Frontend:** React.js, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT, bcrypt
- **Other:** Axios, Lucide React

## Getting Started

### Prerequisites
- Node.js
- npm
- MongoDB

### Installation

Clone the repository:

```bash
git clone https://github.com/anukritiverma236-hub/PingList.git
cd PingList
```

Install backend dependencies:

```bash
cd backend
npm install
```

Create a `.env` file in `backend`:

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=your_sender_address
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Install frontend dependencies in a separate terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in `frontend`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

## Deployment

- **Frontend:** [Vercel](https://ping-list.vercel.app/)
- **Backend:** [Render](https://pinglist.onrender.com/)

## Creator

**Anukriti Verma**

Computer Science and Engineering student interested in software development, machine learning and building practical applications.

---

*Built with care and curiosity.*
