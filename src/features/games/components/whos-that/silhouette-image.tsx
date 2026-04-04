import { motion } from "motion/react"

import { cn } from "@/lib/utils"

interface SilhouetteImageProps {
  src: string
  alt: string
  revealed: boolean
}

export function SilhouetteImage({ src, alt, revealed }: SilhouetteImageProps) {
  return (
    <div className="relative flex items-center justify-center">
      <motion.div
        className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 blur-3xl"
        animate={{
          scale: revealed ? 1.2 : 1,
          opacity: revealed ? 0.6 : 0.3,
        }}
        transition={{ duration: 0.5 }}
      />
      <motion.img
        src={src}
        alt={alt}
        className={cn(
          "relative z-10 h-48 w-48 object-contain drop-shadow-2xl sm:h-64 sm:w-64",
          !revealed && "brightness-0 saturate-100",
        )}
        animate={{
          filter: revealed ? "brightness(1) saturate(1)" : "brightness(0) saturate(1)",
          scale: revealed ? [1, 1.15, 1.05] : 1,
        }}
        transition={{
          filter: { duration: 0.6, ease: "easeOut" },
          scale: { duration: 0.5, times: [0, 0.6, 1], ease: "easeOut" },
        }}
      />
    </div>
  )
}
