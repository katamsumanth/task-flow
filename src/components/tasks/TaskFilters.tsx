import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PRIORITIES, STATUSES } from "@/lib/tasks";
import { NO_FILTER, type TaskFilter } from "@/lib/taskFilters";

export const SEARCH_MAX_LENGTH = 100;

interface TaskFiltersProps {
  value: TaskFilter;
  onChange: (value: TaskFilter) => void;
}

export function TaskFilters({ value, onChange }: TaskFiltersProps) {
  const isFiltered =
    value.status !== "all" || value.priority !== "all" || value.search !== "";

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="relative flex-1 lg:max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Search tasks"
          placeholder="Search by title"
          maxLength={SEARCH_MAX_LENGTH}
          value={value.search}
          onChange={(event) => onChange({ ...value, search: event.target.value })}
          className="pl-9"
        />
      </div>

      <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:max-w-md">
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

      {isFiltered && (
        <Button variant="ghost" onClick={() => onChange(NO_FILTER)}>
          <X className="mr-2 h-4 w-4" />
          Clear filters
        </Button>
      )}
    </div>
  );
}
