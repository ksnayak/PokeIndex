import { motion } from "motion/react"

export function SkeletonCard() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-4">
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
        animate={{ x: ["-100%", "100%"] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
      />
      <div className="bg-muted mx-auto mb-3 h-24 w-24 rounded-lg" />
      <div className="bg-muted mx-auto mb-2 h-4 w-20 rounded" />
      <div className="bg-muted mx-auto mb-3 h-3 w-12 rounded" />
      <div className="flex justify-center gap-1">
        <div className="bg-muted h-5 w-12 rounded-full" />
        <div className="bg-muted h-5 w-12 rounded-full" />
      </div>
    </div>
  )
}
