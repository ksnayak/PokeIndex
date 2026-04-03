import { useState, useEffect } from "react"

function getColumnCount(): number {
  if (typeof window === "undefined") return 2
  const w = window.innerWidth
  if (w >= 1280) return 6
  if (w >= 1024) return 5
  if (w >= 768) return 4
  if (w >= 640) return 3
  return 2
}

export function useColumnCount(): number {
  const [cols, setCols] = useState(getColumnCount)

  useEffect(() => {
    const handler = () => setCols(getColumnCount())
    window.addEventListener("resize", handler)
    return () => window.removeEventListener("resize", handler)
  }, [])

  return cols
}
