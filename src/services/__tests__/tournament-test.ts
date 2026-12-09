import { getTournamentHighlights } from '../tournament'
import { DrawResult, Team } from '@/types'

function makeTeam(id: string, overall: number): Team {
  return {
    id,
    name: id,
    shortName: id,
    overall,
    leagueId: 'eng1',
    league: 'Premier',
    nation: 'England',
  }
}

function makeRound(a: Team, b: Team): DrawResult {
  return { team1: a, team2: b, version: 'fc24', timestamp: 0 }
}

describe('getTournamentHighlights', () => {
  test('returns null when no round was played', () => {
    expect(getTournamentHighlights([])).toBeNull()
  })

  test('finds the closest match and the strongest team', () => {
    const rounds = [
      makeRound(makeTeam('a', 80), makeTeam('b', 86)),
      makeRound(makeTeam('c', 88), makeTeam('d', 87)),
      makeRound(makeTeam('e', 79), makeTeam('f', 79)),
    ]

    const highlights = getTournamentHighlights(rounds)

    expect(highlights?.closest.round).toBe(3)
    expect(highlights?.closest.diff).toBe(0)
    expect(highlights?.strongest.round).toBe(2)
    expect(highlights?.strongest.team.id).toBe('c')
  })

  test('keeps the earliest round on ties', () => {
    const rounds = [
      makeRound(makeTeam('a', 85), makeTeam('b', 84)),
      makeRound(makeTeam('c', 85), makeTeam('d', 84)),
    ]

    const highlights = getTournamentHighlights(rounds)

    expect(highlights?.closest.round).toBe(1)
    expect(highlights?.strongest.team.id).toBe('a')
  })
})
