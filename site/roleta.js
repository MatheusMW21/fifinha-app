// Hero phone: replays the app's roulette with real FC 24 teams.
// Same pacing as src/components/TeamsReveal.tsx. Skipped for reduced motion:
// the static result written in the HTML stays on screen.
;(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  var TEAMS = [
    { name: 'FC Barcelona', code: 'BAR', overall: 88, league: 'La Liga', nation: 'Espanha', flag: 'es' },
    { name: 'Manchester City', code: 'MC', overall: 86, league: 'Premier League', nation: 'Inglaterra', flag: 'en' },
    { name: 'Real Madrid', code: 'RM', overall: 85, league: 'La Liga', nation: 'Espanha', flag: 'es' },
    { name: 'FC Bayern München', code: 'BM', overall: 85, league: 'Bundesliga', nation: 'Alemanha', flag: 'de' },
    { name: 'Arsenal', code: 'ARS', overall: 85, league: 'Premier League', nation: 'Inglaterra', flag: 'en' },
    { name: 'Liverpool', code: 'LIV', overall: 83, league: 'Premier League', nation: 'Inglaterra', flag: 'en' },
    { name: 'Juventus', code: 'JUV', overall: 83, league: 'Serie A', nation: 'Itália', flag: 'it' },
    { name: 'Inter', code: 'INT', overall: 82, league: 'Serie A', nation: 'Itália', flag: 'it' },
    { name: 'Borussia Dortmund', code: 'BD', overall: 81, league: 'Bundesliga', nation: 'Alemanha', flag: 'de' },
    { name: 'Aston Villa', code: 'AV', overall: 81, league: 'Premier League', nation: 'Inglaterra', flag: 'en' },
    { name: 'Real Sociedad', code: 'RS', overall: 81, league: 'La Liga', nation: 'Espanha', flag: 'es' },
    { name: 'Milan', code: 'MIL', overall: 80, league: 'Serie A', nation: 'Itália', flag: 'it' },
  ]

  var FIRST_DELAY_MS = 55
  var SLOWDOWN = 1.14
  var LAST_DELAY_MS = 330
  var STOP_PAUSE_MS = 300
  var BETWEEN_SPINS_MS = 400
  var HOLD_RESULT_MS = 3500

  var cards = [document.getElementById('card-1'), document.getElementById('card-2')]
  var vs = document.getElementById('vs')
  var diffEl = document.getElementById('diff')
  if (!cards[0] || !cards[1] || !vs || !diffEl) return

  function part(card, name) {
    return card.querySelector('[data-part="' + name + '"]')
  }

  function show(card, team, state) {
    card.classList.toggle('waiting', state === 'waiting')
    card.classList.toggle('spinning', state === 'spinning')
    part(card, 'crest').textContent = state === 'waiting' ? '?' : team.code
    part(card, 'status').textContent =
      state === 'waiting' ? 'Aguardando' : state === 'spinning' ? 'Sorteando…' : ''
    part(card, 'ovr').textContent = state === 'revealed' ? team.overall : '--'
    part(card, 'team').textContent = state === 'waiting' ? '—' : team.name
    part(card, 'flag').className = 'flag flag-' + team.flag
    part(card, 'meta-text').textContent = team.league + ' · ' + team.nation
  }

  function pickPair() {
    var a = Math.floor(Math.random() * TEAMS.length)
    var b = Math.floor(Math.random() * (TEAMS.length - 1))
    if (b >= a) b += 1
    return [TEAMS[a], TEAMS[b]]
  }

  function spin(card, target, onStop) {
    var step = Math.floor(Math.random() * TEAMS.length)
    var delay = FIRST_DELAY_MS
    function tick() {
      step += 1
      delay *= SLOWDOWN
      var isLast = delay >= LAST_DELAY_MS
      show(card, isLast ? target : TEAMS[step % TEAMS.length], 'spinning')
      setTimeout(isLast ? onStop : tick, isLast ? STOP_PAUSE_MS : delay)
    }
    tick()
  }

  function round() {
    var pair = pickPair()
    diffEl.textContent = ' '
    vs.classList.add('hidden')
    show(cards[1], pair[1], 'waiting')

    spin(cards[0], pair[0], function () {
      show(cards[0], pair[0], 'revealed')
      vs.classList.remove('hidden')
      setTimeout(function () {
        spin(cards[1], pair[1], function () {
          show(cards[1], pair[1], 'revealed')
          var diff = Math.abs(pair[0].overall - pair[1].overall)
          diffEl.textContent =
            diff === 0
              ? 'Mesma força: confronto equilibrado'
              : 'Diferença de ' + diff + (diff === 1 ? ' ponto' : ' pontos')
          setTimeout(round, HOLD_RESULT_MS)
        })
      }, BETWEEN_SPINS_MS)
    })
  }

  // Let the visitor see the static result first
  setTimeout(round, 1500)
})()
