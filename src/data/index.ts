import { FifaVersion, TeamsData } from '../types'

const dataMap: Record<FifaVersion, () => TeamsData> = {
  fc22: () => require('./teams_fc22.json'),
  fc23: () => require('./teams_fc23.json'),
  fc24: () => require('./teams_fc24.json'),
  fc25: () => require('./teams_fc25.json'),
  fc26: () => require('./teams_fc26.json'),
  fc27: () => require('./teams_fc27.json'),
}

export function getTeamsData(version: FifaVersion): TeamsData {
  return dataMap[version]()
}
