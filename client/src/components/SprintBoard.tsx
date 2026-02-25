import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type Task } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, GripVertical, MoreVertical, Pencil, Trash2, User } from "lucide-react";

const COLUMNS: { id: Task["status"]; label: string; color: string; headerBg: string }[] = [
  { id: "backlog", label: "Backlog", color: "text-muted-foreground", headerBg: "bg-muted/60" },
  { id: "todo", label: "To Do", color: "text-blue-600 dark:text-blue-400", headerBg: "bg-blue-50 dark:bg-blue-950/40" },
  { id: "inprogress", label: "In Progress", color: "text-orange-600 dark:text-orange-400", headerBg: "bg-orange-50 dark:bg-orange-950/40" },
  { id: "done", label: "Done", color: "text-green-600 dark:text-green-400", headerBg: "bg-green-50 dark:bg-green-950/40" },
];

const PRIORITY_COLORS: Record<Task["priority"], string> = {
  low: "bg-secondary text-secondary-foreground",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

interface SprintBoardProps {
  tasks: Task[];
  onStatusChange: (taskId: string, status: Task["status"]) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onAddTask: (status: Task["status"]) => void;
}

export function SprintBoard({
  tasks,
  onStatusChange,
  onEditTask,
  onDeleteTask,
  onAddTask,
}: SprintBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [overColId, setOverColId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const tasksByColumn = (colId: Task["status"]) =>
    tasks.filter((t) => t.status === colId);

  const handleDragStart = ({ active }: DragStartEvent) => {
    const task = tasks.find((t) => t.id === active.id);
    setActiveTask(task ?? null);
  };

  const handleDragOver = ({ over }: DragOverEvent) => {
    if (!over) {
      setOverColId(null);
      return;
    }
    const overId = String(over.id);
    const isCol = COLUMNS.some((c) => c.id === overId);
    if (isCol) {
      setOverColId(overId);
    } else {
      const overTask = tasks.find((t) => t.id === overId);
      setOverColId(overTask?.status ?? null);
    }
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveTask(null);
    setOverColId(null);
    if (!over) return;

    const taskId = String(active.id);
    const overId = String(over.id);

    const isCol = COLUMNS.some((c) => c.id === overId);
    if (isCol) {
      onStatusChange(taskId, overId as Task["status"]);
      return;
    }

    const overTask = tasks.find((t) => t.id === overId);
    if (overTask) {
      const draggedTask = tasks.find((t) => t.id === taskId);
      if (draggedTask && overTask.status !== draggedTask.status) {
        onStatusChange(taskId, overTask.status);
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 flex-1">
        {COLUMNS.map((col) => {
          const colTasks = tasksByColumn(col.id);
          return (
            <BoardColumn
              key={col.id}
              column={col}
              tasks={colTasks}
              isOver={overColId === col.id}
              onEditTask={onEditTask}
              onDeleteTask={onDeleteTask}
              onAddTask={onAddTask}
            />
          );
        })}
      </div>

      <DragOverlay>
        {activeTask && (
          <TaskCard
            task={activeTask}
            isOverlay
            onEdit={() => {}}
            onDelete={() => {}}
          />
        )}
      </DragOverlay>
    </DndContext>
  );
}

function BoardColumn({
  column,
  tasks,
  isOver,
  onEditTask,
  onDeleteTask,
  onAddTask,
}: {
  column: (typeof COLUMNS)[number];
  tasks: Task[];
  isOver: boolean;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onAddTask: (status: Task["status"]) => void;
}) {
  const { setNodeRef } = useDroppable({ id: column.id });
  const totalPoints = tasks.reduce((s, t) => s + (t.points || 0), 0);

  return (
    <div
      ref={setNodeRef}
      data-testid={`column-${column.id}`}
      className={`flex flex-col rounded-lg border transition-colors ${
        isOver ? "border-primary/50 bg-primary/5" : "border-border bg-card/50"
      }`}
    >
      <div className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-t-lg ${column.headerBg}`}>
        <div className="flex items-center gap-2">
          <span className={`text-sm font-semibold ${column.color}`}>{column.label}</span>
          <span className="text-xs text-muted-foreground bg-background/60 rounded-full px-1.5 py-0.5 font-medium">
            {tasks.length}
          </span>
        </div>
        {totalPoints > 0 && (
          <span className="text-xs text-muted-foreground">{totalPoints}pts</span>
        )}
      </div>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-2 p-2 flex-1 min-h-[120px]">
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))}
        </div>
      </SortableContext>

      <div className="px-2 pb-2">
        <Button
          variant="ghost"
          className="w-full justify-start gap-1.5 text-muted-foreground text-sm h-8"
          data-testid={`button-add-task-${column.id}`}
          onClick={() => onAddTask(column.id)}
        >
          <Plus className="h-3.5 w-3.5" />
          Add task
        </Button>
      </div>
    </div>
  );
}

function SortableTaskCard({
  task,
  onEdit,
  onDelete,
}: {
  task: Task;
  onEdit: (t: Task) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <TaskCard
        task={task}
        onEdit={onEdit}
        onDelete={onDelete}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

function TaskCard({
  task,
  onEdit,
  onDelete,
  dragHandleProps,
  isOverlay,
}: {
  task: Task;
  onEdit: (t: Task) => void;
  onDelete: (id: string) => void;
  dragHandleProps?: Record<string, any>;
  isOverlay?: boolean;
}) {
  return (
    <Card
      data-testid={`card-task-${task.id}`}
      className={`flex flex-col gap-2 p-3 cursor-default select-none ${
        isOverlay ? "shadow-lg rotate-1 scale-105" : ""
      }`}
    >
      <div className="flex items-start gap-1.5">
        <button
          {...dragHandleProps}
          className="mt-0.5 cursor-grab active:cursor-grabbing text-muted-foreground/50 flex-shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <p className="text-sm font-medium leading-snug flex-1 min-w-0">{task.title}</p>
        {!isOverlay && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 flex-shrink-0 -mr-1 -mt-0.5"
                data-testid={`button-task-menu-${task.id}`}
              >
                <MoreVertical className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(task)}>
                <Pencil className="h-3.5 w-3.5 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => onDelete(task.id)}
              >
                <Trash2 className="h-3.5 w-3.5 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {task.description && (
        <p className="text-xs text-muted-foreground line-clamp-2 pl-5">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-1.5 pl-5">
        <Badge className={`text-xs ${PRIORITY_COLORS[task.priority]}`}>
          {task.priority}
        </Badge>
        {task.points > 0 && (
          <span className="text-xs text-muted-foreground bg-muted rounded-full px-1.5 py-0.5 font-medium">
            {task.points}pt{task.points !== 1 ? "s" : ""}
          </span>
        )}
        {task.assignee && (
          <span className="text-xs text-muted-foreground flex items-center gap-1 ml-auto">
            <User className="h-3 w-3" />
            {task.assignee}
          </span>
        )}
      </div>
    </Card>
  );
}
