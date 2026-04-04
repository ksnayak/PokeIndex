import { useState, useCallback } from "react"

import { useGameStore, type GameId } from "@/store/game"

interface GameSessionState {
  round: number
  score: number
  streak: number
  bestStreak: number
  isGameOver: boolean
  lastAnswerCorrect: boolean | null
}

export function useGameSession(gameId: GameId) {
  const recordResult = useGameStore((s) => s.recordGameResult)

  const [state, setState] = useState<GameSessionState>({
    round: 1,
    score: 0,
    streak: 0,
    bestStreak: 0,
    isGameOver: false,
    lastAnswerCorrect: null,
  })

  const [correctCount, setCorrectCount] = useState(0)
  const [attemptCount, setAttemptCount] = useState(0)

  const submitAnswer = useCallback(
    (isCorrect: boolean, points = 1) => {
      setAttemptCount((c) => c + 1)

      if (isCorrect) {
        setCorrectCount((c) => c + 1)
        setState((prev) => ({
          ...prev,
          score: prev.score + points,
          streak: prev.streak + 1,
          bestStreak: Math.max(prev.bestStreak, prev.streak + 1),
          lastAnswerCorrect: true,
        }))
      } else {
        setState((prev) => ({
          ...prev,
          streak: 0,
          lastAnswerCorrect: false,
        }))
      }
    },
    [],
  )

  const nextRound = useCallback(() => {
    setState((prev) => ({
      ...prev,
      round: prev.round + 1,
      lastAnswerCorrect: null,
    }))
  }, [])

  const endGame = useCallback(() => {
    setState((prev) => {
      const finalState = { ...prev, isGameOver: true }
      recordResult(gameId, {
        score: finalState.score,
        streak: finalState.bestStreak,
        correct: correctCount + (prev.lastAnswerCorrect ? 0 : 0),
        attempted: attemptCount,
      })
      return finalState
    })
  }, [gameId, recordResult, correctCount, attemptCount])

  const restart = useCallback(() => {
    setState({
      round: 1,
      score: 0,
      streak: 0,
      bestStreak: 0,
      isGameOver: false,
      lastAnswerCorrect: null,
    })
    setCorrectCount(0)
    setAttemptCount(0)
  }, [])

  return { ...state, submitAnswer, nextRound, endGame, restart }
}
