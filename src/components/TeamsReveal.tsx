import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, Animated, useAnimatedValue } from 'react-native'
import { DrawResult, Team } from '../types'
import { colors, spacing, fontSize, fonts } from '../constants/theme'
import * as haptics from '../services/haptics'
import { TeamCard, TeamCardStatus } from './TeamCard'

// Roulette pacing: starts fast and slows down until it lands on the drawn team
const FIRST_DELAY_MS = 55
const SLOWDOWN = 1.14
const LAST_DELAY_MS = 330
const STOP_PAUSE_MS = 300
const BETWEEN_SPINS_MS = 400

type Phase = 'spin1' | 'pause' | 'spin2' | 'done'

interface TeamsRevealProps {
  result: DrawResult
  // Teams that flash by while spinning; only read on mount
  spinPool: Team[]
  playerNames: { p1: string; p2: string }
}

// Remount it (via `key`) for every new draw: that restarts the roulette
export function TeamsReveal({ result, spinPool, playerNames }: TeamsRevealProps) {
  const [pool] = useState(() => (spinPool.length > 0 ? spinPool : [result.team1, result.team2]))
  const [phase, setPhase] = useState<Phase>('spin1')
  const [shownTeam, setShownTeam] = useState<Team>(pool[0])
  const vsAnim = useAnimatedValue(0)
  const { team1, team2 } = result

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    const later = (fn: () => void, ms: number) => {
      timers.push(setTimeout(fn, ms))
    }
    let vsAnimation: Animated.CompositeAnimation | null = null

    function spin(target: Team, onStop: () => void) {
      let step = 0
      let delay = FIRST_DELAY_MS
      const tick = () => {
        step += 1
        delay *= SLOWDOWN
        const isLast = delay >= LAST_DELAY_MS
        setShownTeam(isLast ? target : pool[step % pool.length])
        haptics.tick()
        later(isLast ? onStop : tick, isLast ? STOP_PAUSE_MS : delay)
      }
      later(tick, 0)
    }

    spin(team1, () => {
      haptics.impact()
      setPhase('pause')
      vsAnimation = Animated.spring(vsAnim, { toValue: 1, useNativeDriver: true })
      vsAnimation.start()
      later(() => {
        setPhase('spin2')
        spin(team2, () => {
          haptics.impact()
          setPhase('done')
        })
      }, BETWEEN_SPINS_MS)
    })

    return () => {
      timers.forEach(clearTimeout)
      vsAnimation?.stop()
    }
  }, [pool, team1, team2, vsAnim])

  const status1: TeamCardStatus = phase === 'spin1' ? 'spinning' : 'revealed'
  const status2: TeamCardStatus =
    phase === 'spin2' ? 'spinning' : phase === 'done' ? 'revealed' : 'waiting'

  const diff = Math.abs(team1.overall - team2.overall)
  const diffText =
    diff === 0
      ? 'Mesma força: confronto equilibrado'
      : `Diferença de ${diff} ${diff === 1 ? 'ponto' : 'pontos'}`

  return (
    <View style={styles.container}>
      <TeamCard
        team={status1 === 'spinning' ? shownTeam : team1}
        status={status1}
        playerLabel={playerNames.p1 || 'Jogador 1'}
        accentColor={colors.player1}
      />

      <Animated.View
        style={[
          styles.vsRow,
          {
            opacity: vsAnim,
            transform: [
              { scale: vsAnim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
            ],
          },
        ]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View style={styles.vsLine} />
        <View style={styles.vsCircle}>
          <Text style={styles.vsText}>VS</Text>
        </View>
        <View style={styles.vsLine} />
      </Animated.View>

      <TeamCard
        team={status2 === 'spinning' ? shownTeam : team2}
        status={status2}
        playerLabel={playerNames.p2 || 'Jogador 2'}
        accentColor={colors.player2}
      />

      <Text style={styles.diffText} accessibilityLiveRegion="polite">
        {phase === 'done' ? diffText : ' '}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm + 2,
  },
  vsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 4,
  },
  vsLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  vsCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vsText: {
    fontFamily: fonts.display,
    fontSize: fontSize.md,
    letterSpacing: 1,
    color: colors.primary,
  },
  diffText: {
    textAlign: 'center',
    paddingTop: spacing.sm,
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
})
