import React, { useCallback, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  BackHandler,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

import { TeamsReveal } from '@/components/TeamsReveal'
import { useSessionStore } from '@/stores/sessionStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { getTeamsData } from '@/data'
import { buildPool, drawTeams } from '@/services/draw'
import { colors, spacing, radius, fontSize, fonts, touchTarget } from '@/constants/theme'
import { FIFA_VERSIONS } from '@/types'
import * as haptics from '@/services/haptics'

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

  useEffect(() => {
    if (!currentResult || !selectedVersion) router.replace('/')
  }, [currentResult, selectedVersion])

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

  if (!currentResult || !selectedVersion) return null

  const versionLabel =
    FIFA_VERSIONS.find((v) => v.value === selectedVersion)?.label ?? selectedVersion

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

  // Same pool as the draw; in a tournament, teams from earlier rounds no longer flash by
  const previousIds = tournament?.rounds.slice(0, -1).flatMap((r) => [r.team1.id, r.team2.id]) ?? []
  const spinPool = buildPool(
    getTeamsData(selectedVersion).teams,
    selectedVersion,
    tournament?.competition ?? 'quick-match',
    tournament ? null : leagueFilter,
  ).filter((team) => !previousIds.includes(team.id))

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
          <TeamsReveal
            key={`${currentResult.timestamp}-${currentResult.team1.id}-${currentResult.team2.id}`}
            result={currentResult}
            spinPool={spinPool}
            playerNames={playerNames}
          />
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
