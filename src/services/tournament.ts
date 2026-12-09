import { DrawResult, Team } from '../types'

export interface TournamentHighlights {
  closest: { round: number; result: DrawResult; diff: number }
  strongest: { round: number; team: Team }
}

// First match wins ties, so the earliest round is shown
export function getTournamentHighlights(rounds: DrawResult[]): TournamentHighlights | null {
  if (rounds.length === 0) return null

  let closest = { round: 1, result: rounds[0], diff: Infinity }
  let strongest = { round: 1, team: rounds[0].team1 }

  rounds.forEach((result, index) => {
    const round = index + 1
    const diff = Math.abs(result.team1.overall - result.team2.overall)
    if (diff < closest.diff) closest = { round, result, diff }

    for (const team of [result.team1, result.team2]) {
      if (team.overall > strongest.team.overall) strongest = { round, team }
    }
  })

  return { closest, strongest }
}
