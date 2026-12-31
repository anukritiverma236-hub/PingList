

# PingList

A full-stack productivity application to organise tasks, track habits, manage routines, and stay focused.

**Live Demo:** https://ping-list.vercel.app/

## Features

- **Dashboard** – Overview of productivity and daily activities.
- **Tasks** – Create, organise and track tasks with due dates.
- **Notes & Checklists** – Manage notes and everyday lists.
- **Routines & Habits** – Build and track consistent habits.
- **Focus** – Dedicated productivity and focus tools.
- **Productivity Insights** – Review productivity and progress.
- **Daily Journal** – Record daily thoughts and reflections.
- **Notifications** – In-app notifications and task reminders.
- **Personalisation** – Light and dark themes.

## Tech Stack

- **Frontend:** React.js, Vite, JavaScript, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT
- **API:** Axios
- **Deployment:** Vercel, Render

## Project Structure

```text
PingList/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
└── README.md
```

## Setup

**1. Clone the repository**

```bash
git clone https://github.com/anukritiverma236-hub/PingList.git
cd PingList
```

**2. Backend**

```bash
cd backend
npm install
npm run dev
```

Create a `.env` file in `backend/`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

**3. Frontend**

```bash
cd frontend
npm install
npm run dev
```

Create a `.env` file in `frontend/`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB

## Author

**Anukriti Verma**

