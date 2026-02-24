# SprintBoard — Agile Sprint Tracker

## Overview
A full-featured agile sprint tracker built with React (Vite) + Tailwind CSS, Firebase Auth, and Cloud Firestore.

## Architecture

- **Frontend**: React 18 + TypeScript + Vite, served at port 5000 via Express
- **Auth**: Firebase Authentication (email/password)
- **Database**: Cloud Firestore (client-side SDK, no backend DB calls needed)
- **Styling**: Tailwind CSS + shadcn/ui components
- **Routing**: wouter
- **State**: TanStack Query v5 for async server state
- **Drag & Drop**: @dnd-kit/core + @dnd-kit/sortable

## Project Structure

```
client/src/
  App.tsx                    # Root app with AuthProvider + Router
  contexts/
    AuthContext.tsx           # Firebase Auth context (login/register/logout)
  lib/
    firebase.ts               # Firebase app init and re-exports
    firestore.ts              # Firestore CRUD helpers + type definitions
  pages/
    Login.tsx                 # Email/password login + register
    Dashboard.tsx             # Projects list with create/delete
    ProjectPage.tsx           # Sprint selector + kanban board
  components/
    SprintBoard.tsx           # DnD kanban board (Backlog, To Do, In Progress, Done)
    SprintSummary.tsx         # Sprint stats: points, velocity, timeline
```

## Data Model (Firestore)

- **projects** — `{id, name, description, ownerId, color, createdAt}`
- **sprints** — `{id, projectId, name, goal, startDate, endDate, status, createdAt}`
- **tasks** — `{id, projectId, sprintId, title, description, status, priority, points, assignee, createdAt}`

## Environment Secrets Required

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_PROJECT_ID`

## Running

```bash
npm run dev   # Starts Express + Vite on port 5000
```
