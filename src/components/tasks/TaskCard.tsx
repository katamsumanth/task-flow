import { useState } from "react";
import { CalendarDays, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DeleteTaskDialog } from "@/components/tasks/DeleteTaskDialog";
import { STATUSES, saveTasks, tasks, type Priority, type Status, type Task } from "@/lib/tasks";

const PRIORITY_STYLES: Record<Priority, string> = {
  Low: "bg-slate-100 text-slate-700 hover:bg-slate-100",
  Medium: "bg-amber-100 text-amber-800 hover:bg-amber-100",
  High: "bg-rose-100 text-rose-700 hover:bg-rose-100",
};

const STATUS_STYLES: Record<Status, string> = {
  Pending: "bg-violet-100 text-violet-700 hover:bg-violet-100",
  "In Progress": "bg-sky-100 text-sky-700 hover:bg-sky-100",
  Completed: "bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
};

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
}

export function TaskCard({ task, onEdit }: TaskCardProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [statusError, setStatusError] = useState(false);

  const changeStatus = (status: Status) => {
    const next = tasks.get().map((t) => (t.id === task.id ? { ...t, status } : t));
    setStatusError(!saveTasks(next));
  };

  const deleteTask = () => {
    tasks.set(tasks.get().filter((t) => t.id !== task.id));
    setDeleteOpen(false);
  };

  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="break-words font-semibold leading-snug">{task.title}</h2>
        <Badge className={PRIORITY_STYLES[task.priority]}>{task.priority}</Badge>
      </div>

      {task.description && (
        <p className="whitespace-pre-line break-words text-sm text-muted-foreground">
          {task.description}
        </p>
      )}

      <div className="mt-auto space-y-1 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
          Due {task.dueDate}
        </p>
        <p>Created {new Date(task.createdAt).toLocaleDateString()}</p>
      </div>

      <div className="space-y-2 border-t pt-3">
        <div className="flex items-center gap-2">
          <Select value={task.status} onValueChange={(v) => changeStatus(v as Status)}>
            <SelectTrigger aria-label={`Change status of ${task.title}`} className="h-9 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  <Badge className={STATUS_STYLES[s]}>{s}</Badge>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {statusError && (
          <p role="alert" className="text-sm text-destructive">
            Could not update the status. Please try again.
          </p>
        )}
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="sm" onClick={() => onEdit(task)}>
            <Pencil className="mr-2 h-4 w-4" aria-hidden="true" />
            Edit
          </Button>
          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
            Delete
          </Button>
        </div>
      </div>

      <DeleteTaskDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        taskTitle={task.title}
        onConfirm={deleteTask}
      />
    </article>
  );
}
