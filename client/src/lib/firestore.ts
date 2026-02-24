import {
  db,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "./firebase";

export interface Project {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  color: string;
  createdAt: Date;
}

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
  status: "planning" | "active" | "completed";
  createdAt: Date;
}

export interface Task {
  id: string;
  projectId: string;
  sprintId: string | null;
  title: string;
  description: string;
  status: "backlog" | "todo" | "inprogress" | "done";
  priority: "low" | "medium" | "high";
  points: number;
  assignee: string;
  createdAt: Date;
}

export type InsertProject = Omit<Project, "id" | "createdAt">;
export type InsertSprint = Omit<Sprint, "id" | "createdAt">;
export type InsertTask = Omit<Task, "id" | "createdAt">;

function toDate(val: any): Date {
  if (!val) return new Date();
  if (val.toDate) return val.toDate();
  return new Date(val);
}

// Projects
export async function getProjects(ownerId: string): Promise<Project[]> {
  const q = query(
    collection(db, "projects"),
    where("ownerId", "==", ownerId)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: toDate((d.data() as any).createdAt) } as Project));
}

export async function createProject(data: InsertProject): Promise<Project> {
  const ref = await addDoc(collection(db, "projects"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return { id: ref.id, ...data, createdAt: new Date() };
}

export async function updateProject(id: string, data: Partial<InsertProject>): Promise<void> {
  await updateDoc(doc(db, "projects", id), data);
}

export async function deleteProject(id: string): Promise<void> {
  await deleteDoc(doc(db, "projects", id));
}

// Sprints
export async function getSprints(projectId: string): Promise<Sprint[]> {
  const q = query(
    collection(db, "sprints"),
    where("projectId", "==", projectId)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: toDate((d.data() as any).createdAt) } as Sprint));
}

export async function createSprint(data: InsertSprint): Promise<Sprint> {
  const ref = await addDoc(collection(db, "sprints"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return { id: ref.id, ...data, createdAt: new Date() };
}

export async function updateSprint(id: string, data: Partial<InsertSprint>): Promise<void> {
  await updateDoc(doc(db, "sprints", id), data);
}

export async function deleteSprint(id: string): Promise<void> {
  await deleteDoc(doc(db, "sprints", id));
}

// Tasks
export async function getTasks(projectId: string): Promise<Task[]> {
  const q = query(
    collection(db, "tasks"),
    where("projectId", "==", projectId)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: toDate((d.data() as any).createdAt) } as Task));
}

export async function createTask(data: InsertTask): Promise<Task> {
  const ref = await addDoc(collection(db, "tasks"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return { id: ref.id, ...data, createdAt: new Date() };
}

export async function updateTask(id: string, data: Partial<InsertTask>): Promise<void> {
  await updateDoc(doc(db, "tasks", id), data);
}

export async function deleteTask(id: string): Promise<void> {
  await deleteDoc(doc(db, "tasks", id));
}
