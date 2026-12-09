import { teamCode } from '../teamCode'

describe('teamCode', () => {
  test.each([
    ['Arsenal', 'ARS'],
    ['Real Madrid', 'RM'],
    ['Manchester City', 'MC'],
    ['FC Barcelona', 'BAR'],
    ['FC Bayern München', 'BM'],
    ['Atlético de Madrid', 'AM'],
    ['Paris Saint-Germain', 'PS'],
    ['West Ham United', 'WHU'],
  ])('%s → %s', (name, code) => {
    expect(teamCode(name)).toBe(code)
  })

  test('falls back to the first letters when every word is ignored', () => {
    expect(teamCode('FC')).toBe('FC')
  })
})
