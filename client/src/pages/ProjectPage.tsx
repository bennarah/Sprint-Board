import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import {
  getProjects,
  getSprints,
  getTasks,
  createSprint,
  updateSprint,
  deleteSprint,
  createTask,
  updateTask,
  deleteTask,
  type Sprint,
  type Task,
  type InsertSprint,
  type InsertTask,
} from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { SprintBoard } from "@/components/SprintBoard";
import { SprintSummary } from "@/components/SprintSummary";
import {
  ArrowLeft,
  Plus,
  MoreVertical,
  Trash2,
  Zap,
  ChevronDown,
  CalendarDays,
  Target,
  Play,
  CheckCircle2,
  Clock,
} from "lucide-react";

const statusColors: Record<string, string> = {
  planning: "bg-secondary text-secondary-foreground",
  active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  completed: "bg-muted text-muted-foreground",
};

const statusIcons: Record<string, any> = {
  planning: Clock,
  active: Play,
  completed: CheckCircle2,
};

export default function ProjectPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [selectedSprintId, setSelectedSprintId] = useState<string | null>(null);
  const [sprintDialogOpen, setSprintDialogOpen] = useState(false);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Sprint form state
  const [sprintName, setSprintName] = useState("");
  const [sprintGoal, setSprintGoal] = useState("");
  const [sprintStart, setSprintStart] = useState("");
  const [sprintEnd, setSprintEnd] = useState("");
  const [sprintStatus, setSprintStatus] = useState<Sprint["status"]>("planning");

  // Task form state
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskPriority, setTaskPriority] = useState<Task["priority"]>("medium");
  const [taskPoints, setTaskPoints] = useState(1);
  const [taskAssignee, setTaskAssignee] = useState("");
  const [taskStatus, setTaskStatus] = useState<Task["status"]>("backlog");

  const { data: projects = [] } = useQuery({
    queryKey: ["projects", user?.uid],
    queryFn: () => getProjects(user!.uid),
    enabled: !!user,
  });

  const project = projects.find((p) => p.id === projectId);

  const { data: sprints = [], isLoading: sprintsLoading } = useQuery({
    queryKey: ["sprints", projectId],
    queryFn: () => getSprints(projectId!),
    enabled: !!projectId,
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ["tasks", projectId],
    queryFn: () => getTasks(projectId!),
    enabled: !!projectId,
  });

  const selectedSprint = selectedSprintId
    ? sprints.find((s) => s.id === selectedSprintId) ?? null
    : sprints.find((s) => s.status === "active") ?? sprints[0] ?? null;

  const sprintTasks = tasks.filter(
    (t) => t.sprintId === (selectedSprint?.id ?? null) || (!t.sprintId && !selectedSprint)
  );

  const createSprintMutation = useMutation({
    mutationFn: (data: InsertSprint) => createSprint(data),
    onSuccess: (sprint) => {
      qc.invalidateQueries({ queryKey: ["sprints", projectId] });
      setSprintDialogOpen(false);
      resetSprintForm();
      setSelectedSprintId(sprint.id);
      toast({ title: "Sprint created" });
    },
  });

  const updateSprintMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertSprint> }) => updateSprint(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sprints", projectId] }),
  });

  const deleteSprintMutation = useMutation({
    mutationFn: (id: string) => deleteSprint(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sprints", projectId] });
      setSelectedSprintId(null);
      toast({ title: "Sprint deleted" });
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: (data: InsertTask) => createTask(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks", projectId] });
      setTaskDialogOpen(false);
      resetTaskForm();
      toast({ title: "Task created" });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertTask> }) => updateTask(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks", projectId] }),
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks", projectId] });
      toast({ title: "Task deleted" });
    },
  });

  const resetSprintForm = () => {
    setSprintName("");
    setSprintGoal("");
    setSprintStart("");
    setSprintEnd("");
    setSprintStatus("planning");
  };

  const resetTaskForm = () => {
    setTaskTitle("");
    setTaskDesc("");
    setTaskPriority("medium");
    setTaskPoints(1);
    setTaskAssignee("");
    setTaskStatus("backlog");
    setEditingTask(null);
  };

  const handleCreateSprint = (e: React.FormEvent) => {
    e.preventDefault();
    createSprintMutation.mutate({
      projectId: projectId!,
      name: sprintName.trim(),
      goal: sprintGoal.trim(),
      startDate: sprintStart,
      endDate: sprintEnd,
      status: sprintStatus,
    });
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTask) {
      updateTaskMutation.mutate({
        id: editingTask.id,
        data: {
          title: taskTitle.trim(),
          description: taskDesc.trim(),
          priority: taskPriority,
          points: taskPoints,
          assignee: taskAssignee.trim(),
          status: taskStatus,
        },
      });
      setTaskDialogOpen(false);
      resetTaskForm();
    } else {
      createTaskMutation.mutate({
        projectId: projectId!,
        sprintId: selectedSprint?.id ?? null,
        title: taskTitle.trim(),
        description: taskDesc.trim(),
        status: taskStatus,
        priority: taskPriority,
        points: taskPoints,
        assignee: taskAssignee.trim(),
      });
    }
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDesc(task.description);
    setTaskPriority(task.priority);
    setTaskPoints(task.points);
    setTaskAssignee(task.assignee);
    setTaskStatus(task.status);
    setTaskDialogOpen(true);
  };

  const handleTaskStatusChange = (taskId: string, status: Task["status"]) => {
    updateTaskMutation.mutate({ id: taskId, data: { status } });
  };

  const StatusIcon = selectedSprint ? statusIcons[selectedSprint.status] : null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 h-14 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            data-testid="button-back"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="h-5 w-px bg-border" />
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center flex-shrink-0">
              <Zap className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="font-semibold truncate">{project?.name ?? "Loading..."}</span>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto w-full px-6 py-6 flex flex-col gap-6 flex-1">
        {/* Sprint selector bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {sprintsLoading ? (
              <Skeleton className="h-9 w-36" />
            ) : sprints.length === 0 ? (
              <p className="text-sm text-muted-foreground">No sprints yet. Create one to get started.</p>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" data-testid="button-sprint-selector" className="gap-2">
                    {selectedSprint ? (
                      <>
                        {StatusIcon && <StatusIcon className="h-3.5 w-3.5" />}
                        <span className="truncate max-w-[180px]">{selectedSprint.name}</span>
                      </>
                    ) : (
                      "Select Sprint"
                    )}
                    <ChevronDown className="h-3.5 w-3.5 ml-1 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {sprints.map((s) => {
                    const Icon = statusIcons[s.status];
                    return (
                      <DropdownMenuItem
                        key={s.id}
                        data-testid={`button-sprint-${s.id}`}
                        onClick={() => setSelectedSprintId(s.id)}
                        className="gap-2"
                      >
                        <Icon className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="truncate">{s.name}</span>
                        <Badge className={`ml-auto text-xs ${statusColors[s.status]}`}>{s.status}</Badge>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {selectedSprint && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" data-testid="button-sprint-options">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {selectedSprint.status === "planning" && (
                    <DropdownMenuItem
                      onClick={() => updateSprintMutation.mutate({ id: selectedSprint.id, data: { status: "active" } })}
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Start sprint
                    </DropdownMenuItem>
                  )}
                  {selectedSprint.status === "active" && (
                    <DropdownMenuItem
                      onClick={() => updateSprintMutation.mutate({ id: selectedSprint.id, data: { status: "completed" } })}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Complete sprint
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => deleteSprintMutation.mutate(selectedSprint.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete sprint
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              data-testid="button-new-sprint"
              onClick={() => setSprintDialogOpen(true)}
            >
              <CalendarDays className="h-4 w-4 mr-2" />
              New Sprint
            </Button>
            <Button
              data-testid="button-new-task"
              onClick={() => { resetTaskForm(); setTaskDialogOpen(true); }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
          </div>
        </div>

        {/* Sprint summary */}
        {selectedSprint && (
          <SprintSummary sprint={selectedSprint} tasks={sprintTasks} />
        )}

        {/* Board */}
        {tasksLoading ? (
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex flex-col gap-3">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ))}
          </div>
        ) : (
          <SprintBoard
            tasks={sprintTasks}
            onStatusChange={handleTaskStatusChange}
            onEditTask={openEditTask}
            onDeleteTask={(id) => deleteTaskMutation.mutate(id)}
            onAddTask={(status) => {
              resetTaskForm();
              setTaskStatus(status);
              setTaskDialogOpen(true);
            }}
          />
        )}
      </div>

      {/* Sprint dialog */}
      <Dialog open={sprintDialogOpen} onOpenChange={setSprintDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Sprint</DialogTitle>
            <DialogDescription>Define the scope and timeline for this sprint.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSprint}>
            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="sprint-name">Sprint name</Label>
                <Input
                  id="sprint-name"
                  data-testid="input-sprint-name"
                  placeholder="e.g. Sprint 1"
                  value={sprintName}
                  onChange={(e) => setSprintName(e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="sprint-goal">Sprint goal</Label>
                <Textarea
                  id="sprint-goal"
                  data-testid="input-sprint-goal"
                  placeholder="What does the team aim to achieve?"
                  value={sprintGoal}
                  onChange={(e) => setSprintGoal(e.target.value)}
                  className="resize-none"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="sprint-start">Start date</Label>
                  <Input
                    id="sprint-start"
                    data-testid="input-sprint-start"
                    type="date"
                    value={sprintStart}
                    onChange={(e) => setSprintStart(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="sprint-end">End date</Label>
                  <Input
                    id="sprint-end"
                    data-testid="input-sprint-end"
                    type="date"
                    value={sprintEnd}
                    onChange={(e) => setSprintEnd(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="sprint-status">Status</Label>
                <Select value={sprintStatus} onValueChange={(v) => setSprintStatus(v as Sprint["status"])}>
                  <SelectTrigger id="sprint-status" data-testid="select-sprint-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planning">Planning</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setSprintDialogOpen(false)}>Cancel</Button>
              <Button type="submit" data-testid="button-create-sprint" disabled={createSprintMutation.isPending}>
                Create Sprint
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Task dialog */}
      <Dialog open={taskDialogOpen} onOpenChange={(open) => { if (!open) resetTaskForm(); setTaskDialogOpen(open); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTask ? "Edit Task" : "Add Task"}</DialogTitle>
            <DialogDescription>
              {editingTask ? "Update the task details below." : "Add a new task to the board."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateTask}>
            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="task-title">Title</Label>
                <Input
                  id="task-title"
                  data-testid="input-task-title"
                  placeholder="e.g. Implement login page"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="task-desc">Description</Label>
                <Textarea
                  id="task-desc"
                  data-testid="input-task-description"
                  placeholder="Task details, acceptance criteria..."
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="resize-none"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="task-status">Status</Label>
                  <Select value={taskStatus} onValueChange={(v) => setTaskStatus(v as Task["status"])}>
                    <SelectTrigger id="task-status" data-testid="select-task-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="backlog">Backlog</SelectItem>
                      <SelectItem value="todo">To Do</SelectItem>
                      <SelectItem value="inprogress">In Progress</SelectItem>
                      <SelectItem value="done">Done</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="task-priority">Priority</Label>
                  <Select value={taskPriority} onValueChange={(v) => setTaskPriority(v as Task["priority"])}>
                    <SelectTrigger id="task-priority" data-testid="select-task-priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="task-points">Story points</Label>
                  <Input
                    id="task-points"
                    data-testid="input-task-points"
                    type="number"
                    min={0}
                    max={100}
                    value={taskPoints}
                    onChange={(e) => setTaskPoints(Number(e.target.value))}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="task-assignee">Assignee</Label>
                  <Input
                    id="task-assignee"
                    data-testid="input-task-assignee"
                    placeholder="e.g. Jane D."
                    value={taskAssignee}
                    onChange={(e) => setTaskAssignee(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => { resetTaskForm(); setTaskDialogOpen(false); }}>
                Cancel
              </Button>
              <Button type="submit" data-testid="button-save-task" disabled={createTaskMutation.isPending || updateTaskMutation.isPending}>
                {editingTask ? "Save changes" : "Add task"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
