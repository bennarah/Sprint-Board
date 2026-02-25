# SprintBoard — Agile Sprint Tracker

SprintBoard is a sprint management web application with authentication and a drag-and-drop Kanban board for tracking tasks across sprint stages.

## Tech Stack
React (Vite) • TypeScript • Firebase Authentication • Firestore • @dnd-kit

## Overview
SprintBoard allows users to create projects and manage sprint tasks across four stages: Backlog, To Do, In Progress, and Done. Data is persisted in Firestore and scoped per authenticated user.

## Key Features
- Email/password authentication (Firebase Auth)
- User-scoped Firestore data model
- Drag-and-drop Kanban board using @dnd-kit
- Sprint lifecycle tracking (Planning → Active → Completed)
- Create, edit, delete, and transition tasks between columns
- Modular React component architecture with TypeScript

## Technical Highlights
- Implemented dynamic drag-and-drop state transitions with custom droppable zones
- Designed Firestore data structure for projects, sprints, and tasks
- Resolved state synchronization issues between drag context and persistent storage
- Applied secure Firestore rules to restrict data access to authenticated users

## Status
Active development. Additional features planned:
- Sprint analytics and burndown chart
- Role-based access control
- Task filtering and search

