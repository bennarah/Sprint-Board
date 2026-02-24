import { type Sprint, type Task } from "@/lib/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CalendarDays, Target, TrendingUp, CheckCircle2 } from "lucide-react";
import { format, differenceInDays } from "date-fns";

interface SprintSummaryProps {
  sprint: Sprint;
  tasks: Task[];
}

export function SprintSummary({ sprint, tasks }: SprintSummaryProps) {
  const totalPoints = tasks.reduce((sum, t) => sum + (t.points || 0), 0);
  const completedPoints = tasks
    .filter((t) => t.status === "done")
    .reduce((sum, t) => sum + (t.points || 0), 0);
  const completedTasks = tasks.filter((t) => t.status === "done").length;
  const totalTasks = tasks.length;
  const velocity = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;

  const daysLeft =
    sprint.endDate
      ? Math.max(0, differenceInDays(new Date(sprint.endDate), new Date()))
      : null;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "—";
    try {
      return format(new Date(dateStr), "MMM d, yyyy");
    } catch {
      return dateStr;
    }
  };

  const statusColors: Record<string, string> = {
    planning: "bg-secondary text-secondary-foreground",
    active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
    completed: "bg-muted text-muted-foreground",
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-semibold text-base">{sprint.name}</h2>
        <Badge className={statusColors[sprint.status]}>{sprint.status}</Badge>
        {sprint.goal && (
          <span className="text-sm text-muted-foreground flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5 flex-shrink-0" />
            {sprint.goal}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <SummaryCard
          icon={<CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />}
          label="Completed"
          value={`${completedTasks} / ${totalTasks}`}
          sub="tasks"
        />
        <SummaryCard
          icon={<TrendingUp className="h-4 w-4 text-primary" />}
          label="Story Points"
          value={`${completedPoints} / ${totalPoints}`}
          sub="points completed"
        />
        <SummaryCard
          icon={<TrendingUp className="h-4 w-4 text-violet-500" />}
          label="Velocity"
          value={`${velocity}%`}
          sub="completion rate"
          progress={velocity}
        />
        <SummaryCard
          icon={<CalendarDays className="h-4 w-4 text-orange-500" />}
          label="Timeline"
          value={daysLeft !== null ? `${daysLeft}d left` : "—"}
          sub={sprint.startDate && sprint.endDate ? `${formatDate(sprint.startDate)} – ${formatDate(sprint.endDate)}` : "No dates set"}
        />
      </div>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  sub,
  progress,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  progress?: number;
}) {
  return (
    <Card>
      <CardContent className="p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground font-medium">{label}</span>
          {icon}
        </div>
        <div>
          <p className="text-xl font-bold tracking-tight" data-testid={`text-summary-${label.toLowerCase().replace(" ", "-")}`}>{value}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
        </div>
        {progress !== undefined && (
          <Progress value={progress} className="h-1.5" />
        )}
      </CardContent>
    </Card>
  );
}
