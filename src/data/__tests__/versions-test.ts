import { getTeamsData } from '..'
import { FIFA_VERSIONS } from '@/types'

describe('FIFA_VERSIONS', () => {
  test.each(FIFA_VERSIONS)(
    '$value is marked as coming soon only when it has no teams',
    (version) => {
      const hasTeams = getTeamsData(version.value).teams.length > 0

      expect(version.comingSoon ?? false).toBe(!hasTeams)
    },
  )
})
