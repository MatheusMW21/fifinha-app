import React, { useCallback, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Animated,
  useAnimatedValue,
  BackHandler,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

import { TeamCard } from '@/components/TeamCard'
import { useSessionStore } from '@/stores/sessionStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { getTeamsData } from '@/data'
import { buildPool, drawTeams } from '@/services/draw'
import { colors, spacing, radius, fontSize, fonts, touchTarget } from '@/constants/theme'
import { FIFA_VERSIONS } from '@/types'
import * as haptics from '@/services/haptics'

// Time between each step of the reveal: team 1, VS, team 2
const REVEAL_STEP_MS = 450

function confirmEndTournament() {
  Alert.alert('Encerrar torneio?', 'Você não poderá continuar este torneio depois.', [
    { text: 'Continuar jogando', style: 'cancel' },
    {
      text: 'Encerrar',
      style: 'destructive',
      onPress: () => router.replace('/tournament-summary'),
    },
  ])
}

export default function ResultScreen() {
  const currentResult = useSessionStore((s) => s.currentResult)
  const selectedVersion = useSessionStore((s) => s.selectedVersion)
  const setCurrentResult = useSessionStore((s) => s.setCurrentResult)
  const tournament = useSessionStore((s) => s.tournament)
  const advanceTournamentRound = useSessionStore((s) => s.advanceTournamentRound)

  const ratingDiff = useSettingsStore((s) => s.ratingDiff)
  const playerNames = useSettingsStore((s) => s.playerNames)
  const leagueFilter = useSettingsStore((s) =>
    selectedVersion ? s.getLeagueFilter(selectedVersion) : null,
  )

  const anim1 = useAnimatedValue(0)
  const animVs = useAnimatedValue(0)
  const anim2 = useAnimatedValue(0)

  useEffect(() => {
    if (!currentResult || !selectedVersion) {
      router.replace('/')
      return
    }
    anim1.setValue(0)
    animVs.setValue(0)
    anim2.setValue(0)
    const reveal = Animated.stagger(REVEAL_STEP_MS, [
      Animated.spring(anim1, { toValue: 1, useNativeDriver: true }),
      Animated.spring(animVs, { toValue: 1, useNativeDriver: true }),
      Animated.spring(anim2, { toValue: 1, useNativeDriver: true }),
    ])
    reveal.start()

    // The button press already vibrates for team 1
    const timers = [1, 2].map((step) => setTimeout(haptics.impact, step * REVEAL_STEP_MS))

    return () => {
      reveal.stop()
      timers.forEach(clearTimeout)
    }
  }, [currentResult, selectedVersion, anim1, animVs, anim2])

  useFocusEffect(
    useCallback(() => {
      if (!tournament) return

      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        confirmEndTournament()
        return true
      })
      return () => subscription.remove()
    }, [tournament]),
  )

  function animStyle(anim: Animated.Value) {
    return {
      opacity: anim,
      transform: [
        { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] }) },
        { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
      ],
    }
  }

  if (!currentResult || !selectedVersion) return null

  const versionLabel =
    FIFA_VERSIONS.find((v) => v.value === selectedVersion)?.label ?? selectedVersion
  const ratingDiffActual = Math.abs(currentResult.team1.overall - currentResult.team2.overall)

  function handleRedraw() {
    haptics.impact()
    if (!selectedVersion) return

    const data = getTeamsData(selectedVersion)
    const excludeIds = tournament?.rounds.flatMap((r) => [r.team1.id, r.team2.id])
    const mode = tournament?.competition ?? 'quick-match'

    const outcome = drawTeams(data.teams, selectedVersion, {
      mode,
      leagueFilter,
      excludeIds,
      ratingDiff,
    })

    if (!outcome.ok) {
      if (tournament) {
        if (outcome.error === 'EMPTY_POOL') {
          Alert.alert('Torneio concluído', 'Todos os times disponíveis já foram sorteados', [
            { text: 'Ver resumo', onPress: () => router.replace('/tournament-summary') },
          ])
          return
        }
        if (outcome.error === 'NO_VALID_PAIR') {
          Alert.alert(
            'Diferença de rating inatingível',
            `Não foi possível encontrar dois times com diferença de até ${ratingDiff} ponto(s) entre os times restantes.\n\nAumente a diferença nas configurações ou encerre o torneio.`,
            [
              { text: 'Ajustar', onPress: () => router.push('/settings') },
              { text: 'Encerrar', style: 'destructive', onPress: handleEncerrar },
            ],
          )
          return
        }
      }
      Alert.alert('Erro no sorteio', 'Não foi possível sortear com os filtros atuais.')
      return
    }

    if (tournament) advanceTournamentRound(outcome.result)
    setCurrentResult(outcome.result)
  }

  function handleEncerrar() {
    router.replace('/tournament-summary')
  }

  const totalGames = tournament
    ? Math.floor(
        buildPool(
          getTeamsData(tournament.version).teams,
          tournament.version,
          tournament.competition,
          null,
        ).length / 2,
      )
    : 0
  const progress =
    tournament && totalGames > 0 ? Math.min(tournament.rounds.length / totalGames, 1) : 0
  const diffText =
    ratingDiffActual === 0
      ? 'Mesma força: confronto equilibrado'
      : `Diferença de ${ratingDiffActual} ${ratingDiffActual === 1 ? 'ponto' : 'pontos'}`

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => (tournament ? confirmEndTournament() : router.back())}
            accessibilityRole="button"
          >
            <Ionicons name="arrow-back" size={20} color={colors.textSecondary} />
            <Text style={styles.backText}>Voltar</Text>
          </TouchableOpacity>

          <View style={styles.headerRight}>
            <View style={styles.versionBadge}>
              <Text style={styles.versionBadgeText}>{versionLabel}</Text>
            </View>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => router.push('/history')}
              accessibilityRole="button"
              accessibilityLabel="Histórico de sorteios"
            >
              <Ionicons name="time-outline" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {tournament ? (
          <View style={styles.progress}>
            <View style={styles.progressHeader}>
              <Text style={styles.copaKicker}>COPA DOS CAMPEÕES</Text>
              <Text style={styles.progressText}>
                JOGO {tournament.rounds.length} DE {totalGames}
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>
          </View>
        ) : (
          <Text style={styles.quickKicker}>PARTIDA RÁPIDA</Text>
        )}

        {/* Teams */}
        <ScrollView
          contentContainerStyle={styles.teamsSection}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.teams}>
            <Animated.View style={animStyle(anim1)}>
              <TeamCard
                team={currentResult.team1}
                playerLabel={playerNames.p1 || 'Jogador 1'}
                accentColor={colors.player1}
              />
            </Animated.View>

            <Animated.View
              style={[styles.vsRow, animStyle(animVs)]}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <View style={styles.vsLine} />
              <View style={styles.vsCircle}>
                <Text style={styles.vsText}>VS</Text>
              </View>
              <View style={styles.vsLine} />
            </Animated.View>

            <Animated.View style={animStyle(anim2)}>
              <TeamCard
                team={currentResult.team2}
                playerLabel={playerNames.p2 || 'Jogador 2'}
                accentColor={colors.player2}
              />
            </Animated.View>
          </View>

          <Text style={styles.diffText}>{diffText}</Text>
        </ScrollView>

        {/* Actions */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.redrawButton}
            onPress={handleRedraw}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            <Ionicons name="shuffle" size={22} color={colors.background} />
            <Text style={styles.redrawButtonText}>
              {tournament ? 'PRÓXIMA RODADA' : 'SORTEAR DE NOVO'}
            </Text>
          </TouchableOpacity>
          {tournament && (
            <TouchableOpacity
              style={styles.endTournamentButton}
              onPress={confirmEndTournament}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              <Text style={styles.endTournamentButtonText}>Encerrar torneio</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.md + 4,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: touchTarget,
    paddingRight: spacing.sm,
  },
  backText: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconButton: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md + 2,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  versionBadge: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md - 4,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
  },
  versionBadgeText: {
    fontFamily: fonts.display,
    color: colors.primary,
    fontSize: fontSize.md,
    letterSpacing: 1,
  },
  quickKicker: {
    textAlign: 'center',
    fontSize: fontSize.xs + 1,
    fontWeight: '700',
    letterSpacing: 2,
    color: colors.primary,
  },
  progress: {
    gap: spacing.sm,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  copaKicker: {
    fontSize: fontSize.xs + 1,
    fontWeight: '700',
    letterSpacing: 2,
    color: colors.gold,
  },
  progressText: {
    fontFamily: fonts.display,
    fontSize: fontSize.lg,
    letterSpacing: 1,
    color: colors.text,
  },
  progressTrack: {
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: colors.gold,
  },
  teamsSection: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  teams: {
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
    paddingTop: spacing.md,
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  footer: {
    paddingBottom: spacing.xl,
    gap: spacing.sm + 2,
  },
  redrawButton: {
    height: 60,
    backgroundColor: colors.primary,
    borderRadius: radius.lg - 2,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm + 2,
  },
  redrawButtonText: {
    fontFamily: fonts.display,
    fontSize: fontSize.xl,
    letterSpacing: 1.5,
    color: colors.background,
  },
  endTournamentButton: {
    height: touchTarget,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.lg - 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endTournamentButtonText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textSecondary,
  },
})
