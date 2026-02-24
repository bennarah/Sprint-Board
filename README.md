# SprintBoard — Agile Sprint Tracker

A lightweight agile sprint tracker built with React (Vite) + Tailwind CSS, Firebase Auth (email/password), and Cloud Firestore.

## Features

- **Authentication** — Register and sign in with email/password via Firebase Auth
- **Projects Dashboard** — Create and manage multiple projects with color labels
- **Sprint Management** — Create sprints with goals, date ranges, and status transitions (Planning → Active → Completed)
- **Kanban Board** — Drag-and-drop tasks across Backlog, To Do, In Progress, and Done columns using @dnd-kit
- **Task Management** — Add tasks with title, description, priority, story points, and assignee
- **Sprint Summary** — Real-time stats: total points, completed points, velocity %, and days remaining

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TypeScript |
| Styling | Tailwind CSS, shadcn/ui |
| Drag & Drop | @dnd-kit/core, @dnd-kit/sortable |
| Auth | Firebase Authentication (email/password) |
| Database | Cloud Firestore |
| Routing | wouter |
| State | TanStack Query v5 |

## Local Setup

### 1. Clone the repo and install dependencies

```bash
git clone <your-repo-url>
cd sprintboard
npm install
```

### 2. Create a Firebase project

1. Go to [https://console.firebase.google.com/](https://console.firebase.google.com/) and create a project.
2. In your project, click **Add app** and select the **Web** platform (`</>`).
3. Go to **Authentication → Sign-in method** and enable **Email/Password**.
4. Go to **Firestore Database** and click **Create database** (start in test mode for development).
5. In **Authentication → Settings → Authorized domains**, add your local dev URL (e.g., `localhost`).

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_PROJECT_ID=your_project_id
```

Find these values in your Firebase project under **Project Settings → Your apps → SDK setup and configuration**.

### 4. Run the development server

```bash
npm run dev
```

The app will be available at `http://localhost:5000`.

## Firestore Security Rules (Production)

Before going to production, update your Firestore security rules so users can only access their own data:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /projects/{projectId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.ownerId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.ownerId;
    }
    match /sprints/{sprintId} {
      allow read, write: if request.auth != null;
    }
    match /tasks/{taskId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Deployment on Replit

### Static Deployment (Replit Static Deployments)

1. Open your Replit project and click **Deploy** in the top-right corner.
2. Choose **Static** deployment type.
3. Set the **Build command** to:
   ```bash
   npm run build
   ```
4. Set the **Output directory** to:
   ```
   dist/public
   ```
5. Add the Firebase environment variables (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_PROJECT_ID`) under the **Secrets** tab in your Replit project settings.
6. In Firebase Console → **Authentication → Settings → Authorized domains**, add your `.replit.app` domain (e.g., `yourproject.replit.app`).
7. Click **Deploy** — Replit will build and host your app automatically.

> Note: After deployment, update your Firebase Firestore security rules for production use.
