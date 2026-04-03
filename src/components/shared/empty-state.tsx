import { motion } from "motion/react"

interface EmptyStateProps {
  title: string
  description?: string
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card/50 px-8 py-20"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <svg
          viewBox="0 0 64 64"
          className="h-8 w-8 text-muted-foreground/60"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="32" cy="32" r="30" stroke="currentColor" strokeWidth="3" />
          <line x1="2" y1="32" x2="62" y2="32" stroke="currentColor" strokeWidth="3" />
          <circle cx="32" cy="32" r="8" stroke="currentColor" strokeWidth="3" fill="currentColor" opacity="0.2" />
        </svg>
      </div>
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && (
          <p className="max-w-sm text-center text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </motion.div>
  )
}
