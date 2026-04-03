import { motion } from "motion/react"

import { Button } from "@/components/ui/button"

interface ErrorFallbackProps {
  error: Error
  resetErrorBoundary?: () => void
}

export function ErrorFallback({ error, resetErrorBoundary }: ErrorFallbackProps) {
  return (
    <motion.div
      className="flex items-center justify-center py-16"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <div className="flex max-w-md flex-col items-center gap-5 rounded-2xl border border-border bg-card px-8 py-10 shadow-sm">
        <svg
          viewBox="0 0 64 64"
          className="h-16 w-16 text-muted-foreground/60"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="32" cy="32" r="30" stroke="currentColor" strokeWidth="3" />
          <line x1="2" y1="32" x2="62" y2="32" stroke="currentColor" strokeWidth="3" />
          <circle cx="32" cy="32" r="8" stroke="currentColor" strokeWidth="3" fill="currentColor" opacity="0.2" />
          <path d="M22 22 L26 26" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M42 22 L38 26" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 42 Q32 36 40 42" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
        <div className="flex flex-col items-center gap-1.5">
          <h2 className="text-lg font-semibold">Something went wrong</h2>
          <p className="max-w-sm text-center text-sm text-muted-foreground">
            {error.message}
          </p>
        </div>
        {resetErrorBoundary && (
          <Button variant="outline" onClick={resetErrorBoundary}>
            Try again
          </Button>
        )}
      </div>
    </motion.div>
  )
}
