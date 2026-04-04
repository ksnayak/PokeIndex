import { AnimatePresence, motion } from "motion/react"
import { Check, X } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"

interface AnswerFeedbackProps {
  isCorrect: boolean | null
}

export function AnswerFeedback({ isCorrect }: AnswerFeedbackProps) {
  return (
    <AnimatePresence>
      {isCorrect !== null && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={cn(
            "flex size-16 items-center justify-center rounded-full",
            isCorrect ? "bg-green-500/20 text-green-500" : "bg-red-500/20 text-red-500",
          )}
        >
          {isCorrect ? <Check size={32} weight="bold" /> : <X size={32} weight="bold" />}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
