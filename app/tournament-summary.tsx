import React, { useEffect } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

import { useSessionStore } from '@/stores/sessionStore'
import { colors, spacing, radius, fontSize, fonts } from '@/constants/theme'
import { getTournamentHighlights } from '@/services/tournament'
import { FIFA_VERSIONS } from '@/types'

export default function TournamentSummaryScreen() {
  const tournament = useSessionStore((s) => s.tournament)
  const endTournament = useSessionStore((s) => s.endTournament)

  useEffect(() => {
    if (!tournament) {
      router.replace('/')
    }
  }, [tournament])

  if (!tournament) return null

  function handleFinish() {
    router.replace('/')
    endTournament()
  }

  const versionLabel =
    FIFA_VERSIONS.find((v) => v.value === tournament.version)?.label ?? tournament.version
  const highlights = getTournamentHighlights(tournament.rounds)
  const games = tournament.rounds.length

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.trophy}>
            <Ionicons name="trophy-outline" size={36} color={colors.gold} />
          </View>
          <Text style={styles.title} accessibilityRole="header">
            COPA DOS CAMPEÕES
          </Text>
          <Text style={styles.subtitle}>
            {versionLabel} · {games} {games === 1 ? 'jogo disputado' : 'jogos disputados'}
          </Text>
        </View>

        {highlights && (
          <View style={styles.highlights}>
            <View style={styles.highlight}>
              <Text style={[styles.highlightLabel, { color: colors.primary }]}>
                MAIS EQUILIBRADO
              </Text>
              <Text style={styles.highlightValue} numberOfLines={2}>
                {highlights.closest.result.team1.shortName.toUpperCase()} ×{' '}
                {highlights.closest.result.team2.shortName.toUpperCase()}
              </Text>
              <Text style={styles.highlightMeta}>
                {highlights.closest.result.team1.overall} contra{' '}
                {highlights.closest.result.team2.overall}
              </Text>
            </View>
            <View style={styles.highlight}>
              <Text style={[styles.highlightLabel, { color: colors.gold }]}>MAIOR OVERALL</Text>
              <Text style={styles.highlightValue} numberOfLines={2}>
                {highlights.strongest.team.shortName.toUpperCase()}
              </Text>
              <Text style={styles.highlightMeta}>
                {highlights.strongest.team.overall} · Rodada {highlights.strongest.round}
              </Text>
            </View>
          </View>
        )}

        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {tournament.rounds.map((round, index) => (
            <View
              key={index}
              style={[styles.roundRow, index < games - 1 && styles.roundDivider]}
              accessible
              accessibilityLabel={`Rodada ${index + 1}: ${round.team1.name} ${round.team1.overall} contra ${round.team2.name} ${round.team2.overall}`}
            >
              <Text style={styles.roundLabel}>R{index + 1}</Text>
              <View style={styles.roundTeams}>
                <View style={styles.roundLine}>
                  <Text style={styles.teamName} numberOfLines={1}>
                    {round.team1.name}
                  </Text>
                  <Text style={[styles.overall, { color: colors.player1 }]}>
                    {round.team1.overall}
                  </Text>
                </View>
                <View style={styles.roundLine}>
                  <Text style={styles.teamName} numberOfLines={1}>
                    {round.team2.name}
                  </Text>
                  <Text style={[styles.overall, { color: colors.player2 }]}>
                    {round.team2.overall}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleFinish}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          <Ionicons name="trophy-outline" size={22} color={colors.background} />
          <Text style={styles.primaryButtonText}>NOVA COPA</Text>
        </TouchableOpacity>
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
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg - 2,
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  trophy: {
    width: 72,
    height: 72,
    borderRadius: radius.lg + 2,
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: colors.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: 1,
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: fontSize.sm + 1,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  highlights: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
  },
  highlight: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg - 2,
    padding: spacing.md - 2,
    gap: spacing.xs + 2,
  },
  highlightLabel: {
    fontSize: fontSize.xs,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  highlightValue: {
    fontFamily: fonts.display,
    fontSize: fontSize.xl - 2,
    lineHeight: 24,
    color: colors.text,
  },
  highlightMeta: {
    fontSize: fontSize.xs + 1,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  list: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  roundRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 4,
    paddingVertical: spacing.md - 4,
  },
  roundDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  roundLabel: {
    width: 28,
    fontFamily: fonts.display,
    fontSize: fontSize.md + 1,
    color: colors.primary,
  },
  roundTeams: {
    flex: 1,
    gap: spacing.xs,
  },
  roundLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  teamName: {
    flex: 1,
    fontSize: fontSize.sm + 1,
    fontWeight: '700',
    color: colors.text,
  },
  overall: {
    fontSize: fontSize.sm + 1,
    fontWeight: '700',
  },
  primaryButton: {
    height: 60,
    backgroundColor: colors.primary,
    borderRadius: radius.lg - 2,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm + 2,
  },
  primaryButtonText: {
    fontFamily: fonts.display,
    fontSize: fontSize.xl,
    letterSpacing: 1.5,
    color: colors.background,
  },
})
