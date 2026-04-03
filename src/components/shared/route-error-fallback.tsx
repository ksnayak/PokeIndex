import { ArrowLeft, WarningCircle } from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"

interface RouteErrorFallbackProps {
  error: Error
  reset: () => void
}

export function RouteErrorFallback({ error, reset }: RouteErrorFallbackProps) {
  return (
    <div className="container mx-auto max-w-lg px-4 py-16 text-center">
      <WarningCircle className="mx-auto mb-4 size-12 text-destructive" weight="duotone" />
      <h2 className="mb-2 text-lg font-semibold">Something went wrong</h2>
      <p className="mb-6 text-sm text-muted-foreground">{error.message}</p>
      <div className="flex justify-center gap-3">
        <Button variant="outline" onClick={reset}>
          Try again
        </Button>
        <Link to="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="size-4" />
            Go home
          </Button>
        </Link>
      </div>
    </div>
  )
}
