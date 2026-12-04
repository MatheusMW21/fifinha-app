import { UCL_TEAMS } from '../ucl-teams'
import { getTeamsData } from '..'
import { FifaVersion } from '@/types'

const versions = Object.keys(UCL_TEAMS) as FifaVersion[]

describe('UCL_TEAMS', () => {
  test.each(versions)('every %s UCL id exists in the teams data', (version) => {
    const teamIds = getTeamsData(version).teams.map((team) => team.id)
    const missing = (UCL_TEAMS[version] ?? []).filter((id) => !teamIds.includes(id))

    expect(missing).toEqual([])
  })
})
