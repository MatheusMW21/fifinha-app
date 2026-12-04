import { buildPool, DrawOptions, drawTeams, shuffle } from '../draw'
import { Team } from '@/types'

function makeTeam(id: string, overall: number, leagueId = 'eng1'): Team {
  return { id, name: id, shortName: id, overall, leagueId, league: 'Liga', nation: 'X' }
}

function makeOptions(overrides: Partial<DrawOptions> = {}): DrawOptions {
  return { mode: 'quick-match', ratingDiff: 'free', leagueFilter: null, ...overrides }
}

const RUNS = 100

afterEach(() => {
  jest.restoreAllMocks()
})

describe('shuffle', () => {
  test('keep the same elements', () => {
    const input = [1, 2, 3, 4, 5]
    const result = shuffle(input)

    expect(result).toHaveLength(input.length)
    expect([...result].sort()).toEqual([...input].sort())
  })

  test('does not change the original array', () => {
    const input = [1, 2, 3, 4, 5]
    shuffle(input)

    expect(input).toEqual([1, 2, 3, 4, 5])
  })

  test('sort on deterministic ways with Math.random controlled', () => {
    const input = [1, 2, 3, 4]
    const output = [2, 3, 4, 1]
    jest.spyOn(Math, 'random').mockReturnValue(0)

    expect(shuffle(input)).toEqual(output)
  })

  test('allows that one element remains on the same position (j can be equal i)', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.99)

    expect(shuffle([1, 2, 3, 4])).toEqual([1, 2, 3, 4])
  })
})

describe('buildPool', () => {
  test('returns only UCL teams in champions-league mode', () => {
    const teams = [makeTeam('fortaleza_fc22', 75), makeTeam('manchester_city_fc22', 85)]
    const pool = buildPool(teams, 'fc22', 'champions-league', null)
    expect(pool.map((team) => team.id)).toEqual(['manchester_city_fc22'])
  })

  test('returns all teams when leagueFilter is null', () => {
    const teams = [makeTeam('a', 75, 'eng1'), makeTeam('b', 80, 'esp1'), makeTeam('c', 82, 'ita1')]

    const pool = buildPool(teams, 'fc22', 'quick-match', null)
    expect(pool.map((team) => team.id)).toEqual(['a', 'b', 'c'])
  })

  test('returns only teams from the selected leagues', () => {
    const teams = [
      makeTeam('a', 75, 'eng1'),
      makeTeam('b', 80, 'esp1'),
      makeTeam('intruder', 82, 'ita1'),
    ]

    const pool = buildPool(teams, 'fc22', 'quick-match', ['eng1', 'esp1'])
    expect(pool.map((team) => team.id)).toEqual(['a', 'b'])
  })

  test('ignores leagueFilter in champions-league mode', () => {
    const teams = [
      makeTeam('manchester_city_fc22', 85, 'eng1'),
      makeTeam('fortaleza_fc22', 75, 'bra1'),
    ]

    const pool = buildPool(teams, 'fc22', 'champions-league', ['bra1'])
    expect(pool.map((team) => team.id)).toEqual(['manchester_city_fc22'])
  })
})

describe('drawTeams', () => {
  describe('errors', () => {
    test('returns NO_DATA when there are no teams', () => {
      const outcome = drawTeams([], 'fc25', makeOptions({ ratingDiff: 3 }))

      expect(outcome).toEqual({ ok: false, error: 'NO_DATA' })
    })

    test('returns EMPTY_POOL when league filter leaves no teams', () => {
      const teams = [makeTeam('a', 80, 'eng1'), makeTeam('b', 80, 'eng1')]

      const outcome = drawTeams(teams, 'fc25', makeOptions({ leagueFilter: ['esp1'] }))

      expect(outcome).toEqual({ ok: false, error: 'EMPTY_POOL' })
    })

    test('returns EMPTY_POOL when only one team remains', () => {
      const outcome = drawTeams([makeTeam('a', 80)], 'fc25', makeOptions({ ratingDiff: 3 }))

      expect(outcome).toEqual({ ok: false, error: 'EMPTY_POOL' })
    })

    test('returns EMPTY_POOL when excludeIds leaves fewer than two teams', () => {
      const teams = [makeTeam('a', 80), makeTeam('b', 80), makeTeam('c', 80)]

      const outcome = drawTeams(teams, 'fc25', makeOptions({ excludeIds: ['a', 'b'] }))

      expect(outcome).toEqual({ ok: false, error: 'EMPTY_POOL' })
    })

    test('returns NO_VALID_PAIR when no pair fits within the rating difference', () => {
      const teams = [makeTeam('a', 70), makeTeam('b', 90)]

      const outcome = drawTeams(teams, 'fc25', makeOptions({ ratingDiff: 2 }))

      expect(outcome).toEqual({ ok: false, error: 'NO_VALID_PAIR' })
    })

    test('accepts an pair which the diff is exactly the limit', () => {
      const teams = [makeTeam('a', 80), makeTeam('b', 83)]

      const outcome = drawTeams(teams, 'fc25', makeOptions({ ratingDiff: 3 }))

      expect(outcome.ok).toBe(true)
    })
  })

  describe('properties', () => {
    const pool = [
      makeTeam('a', 70, 'eng1'),
      makeTeam('b', 72, 'eng1'),
      makeTeam('c', 80, 'esp1'),
      makeTeam('d', 81, 'esp1'),
      makeTeam('e', 90, 'ita1'),
      makeTeam('f', 85, 'ita1'),
    ]

    test('never draws the same team twice in free mode', () => {
      for (let run = 0; run < RUNS; run++) {
        const outcome = drawTeams(pool, 'fc25', makeOptions({ mode: 'quick-match' }))
        if (!outcome.ok) throw new Error(`failed: ${outcome.error}`)

        expect(outcome.result.team1.id).not.toBe(outcome.result.team2.id)
      }
    })

    test('respects the maximum rating difference', () => {
      for (let run = 0; run < RUNS; run++) {
        const outcome = drawTeams(pool, 'fc25', makeOptions({ ratingDiff: 3 }))
        if (!outcome.ok) throw new Error(`failed: ${outcome.error}`)

        const { team1, team2 } = outcome.result
        expect(Math.abs(team1.overall - team2.overall)).toBeLessThanOrEqual(3)
      }
    })

    test('never draws excluded teams', () => {
      const excluded = ['a', 'c', 'e']

      for (let run = 0; run < RUNS; run++) {
        const outcome = drawTeams(pool, 'fc25', makeOptions({ excludeIds: excluded }))
        if (!outcome.ok) throw new Error(`failed: ${outcome.error}`)

        expect(excluded).not.toContain(outcome.result.team1.id)
        expect(excluded).not.toContain(outcome.result.team2.id)
      }
    })

    test('only draws teams from the selected leagues', () => {
      const leagues = ['eng1', 'ita1']

      for (let run = 0; run < RUNS; run++) {
        const outcome = drawTeams(pool, 'fc25', makeOptions({ leagueFilter: leagues }))
        if (!outcome.ok) throw new Error(`failed: ${outcome.error}`)

        expect(leagues).toContain(outcome.result.team1.leagueId)
        expect(leagues).toContain(outcome.result.team2.leagueId)
      }
    })

    test('only draws UCL teams in champions-league mode', () => {
      const teams = [
        makeTeam('manchester_city_fc22', 85),
        makeTeam('liverpool_fc22', 84),
        makeTeam('fortaleza_fc22', 75),
      ]
      const uclIds = ['manchester_city_fc22', 'liverpool_fc22']

      for (let run = 0; run < RUNS; run++) {
        const outcome = drawTeams(teams, 'fc22', makeOptions({ mode: 'champions-league' }))
        if (!outcome.ok) throw new Error(`failed: ${outcome.error}`)

        expect(uclIds).toContain(outcome.result.team1.id)
        expect(uclIds).toContain(outcome.result.team2.id)
      }
    })
  })

  describe('success', () => {
    test('returns both teams when given exactly two teams', () => {
      const teams = [makeTeam('a', 80), makeTeam('b', 81)]

      const outcome = drawTeams(teams, 'fc25', makeOptions({ mode: 'quick-match' }))
      if (!outcome.ok) throw new Error(`failed: ${outcome.error}`)

      const ids = [outcome.result.team1.id, outcome.result.team2.id].sort()
      expect(ids).toEqual(['a', 'b'])
      expect(outcome.result.version).toBe('fc25')
    })
  })
})
