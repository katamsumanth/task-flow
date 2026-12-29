import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PRIORITIES, STATUSES } from "@/lib/tasks";
import { NO_FILTER, type TaskFilter } from "@/lib/taskFilters";

interface TaskFiltersProps {
  value: TaskFilter;
  onChange: (value: TaskFilter) => void;
}

export function TaskFilters({ value, onChange }: TaskFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="grid flex-1 gap-3 sm:max-w-md sm:grid-cols-2">
      <Select
        value={value.status}
        onValueChange={(status) => onChange({ ...value, status: status as TaskFilter["status"] })}
      >
        <SelectTrigger aria-label="Filter by status">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={value.priority}
        onValueChange={(priority) =>
          onChange({ ...value, priority: priority as TaskFilter["priority"] })
        }
      >
        <SelectTrigger aria-label="Filter by priority">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All priorities</SelectItem>
          {PRIORITIES.map((p) => (
            <SelectItem key={p} value={p}>
              {p}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      </div>

      {(value.status !== "all" || value.priority !== "all") && (
        <Button variant="ghost" onClick={() => onChange(NO_FILTER)}>
          <X className="mr-2 h-4 w-4" />
          Clear filters
        </Button>
      )}
    </div>
  );
}
