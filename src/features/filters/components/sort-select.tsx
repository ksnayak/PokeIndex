import { cn } from "@/lib/utils"

interface SortSelectProps {
  value: string
  onChange: (value: string) => void
}

const SORT_OPTIONS = [
  { value: "id", label: "# Number" },
  { value: "name", label: "Name A-Z" },
  { value: "-name", label: "Name Z-A" },
] as const

export function SortSelect({ value, onChange }: SortSelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Sort Pokemon by"
      className={cn(
        "bg-card/80 backdrop-blur-sm",
        "border-input ring-offset-background",
        "focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        "h-10 rounded-lg border px-3 text-sm",
        "w-full sm:w-48",
      )}
    >
      {SORT_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
