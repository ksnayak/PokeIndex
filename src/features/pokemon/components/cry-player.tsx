import { useCallback, useRef, useState } from "react"

import { SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react"
import { motion, AnimatePresence } from "motion/react"
import { toast } from "sonner"

interface CryPlayerProps {
  latestCry: string | null
  legacyCry: string | null
}

const BAR_HEIGHTS = [3, 6, 9, 7, 11, 8, 5, 10, 7, 6, 9, 4]

export function CryPlayer({ latestCry, legacyCry }: CryPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [useLegacy, setUseLegacy] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const hasBoth = !!(latestCry && legacyCry)
  const cryUrl = useLegacy ? (legacyCry ?? latestCry) : (latestCry ?? legacyCry)

  const handlePlay = useCallback(() => {
    if (!cryUrl) return

    if (isPlaying && audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      setIsPlaying(false)
      return
    }

    const audio = new Audio(cryUrl)
    audio.volume = 0.4
    audioRef.current = audio
    setIsPlaying(true)

    audio.play().catch(() => {
      toast.error("Could not play cry audio")
      setIsPlaying(false)
    })

    audio.addEventListener("ended", () => setIsPlaying(false), { once: true })
  }, [cryUrl, isPlaying])

  if (!cryUrl) return null

  return (
    <div className="flex items-center gap-1.5">
      {/* Waveform visualizer */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div
            className="flex items-end gap-[2px]"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.2 }}
          >
            {BAR_HEIGHTS.map((h, i) => (
              <motion.span
                key={i}
                className="block w-[2px] rounded-full bg-primary"
                animate={{ height: [`${h}px`, `${h * 2}px`, `${h}px`] }}
                transition={{
                  repeat: Infinity,
                  duration: 0.5 + (i % 3) * 0.1,
                  delay: i * 0.04,
                  ease: "easeInOut",
                }}
                style={{ height: `${h}px` }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Play button */}
      <motion.button
        onClick={handlePlay}
        aria-label={isPlaying ? "Stop cry" : "Play cry"}
        className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        whileTap={{ scale: 0.9 }}
      >
        {isPlaying ? (
          <SpeakerSlash className="size-5 text-primary" weight="fill" />
        ) : (
          <SpeakerHigh className="size-5" />
        )}
      </motion.button>

      {/* Legacy / Latest toggle */}
      {hasBoth && (
        <button
          onClick={() => {
            setUseLegacy((v) => !v)
            if (isPlaying && audioRef.current) {
              audioRef.current.pause()
              setIsPlaying(false)
            }
          }}
          className="rounded-full px-2 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title="Toggle between latest and legacy cry"
        >
          {useLegacy ? "Legacy" : "Latest"}
        </button>
      )}
    </div>
  )
}
