import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Team } from '../types'
import { colors, spacing, radius, fontSize } from '../constants/theme'

interface TeamCardProps {
  team: Team
  playerLabel: string
  accentColor: string
}

function getOverallColor(overall: number): string {
  if (overall >= 90) return '#FFD700'
  if (overall >= 85) return '#E8C84B'
  if (overall >= 80) return '#C0C0C0'
  if (overall >= 75) return '#CD9B50'
  return '#CD7F32'
}

export function TeamCard({ team, playerLabel, accentColor }: TeamCardProps) {
  const overallColor = getOverallColor(team.overall)

  return (
    <View
      style={[styles.card, { borderLeftColor: accentColor }]}
      accessible
      accessibilityLabel={`${playerLabel}: ${team.name}, overall ${team.overall}, ${team.league}, ${team.nation}`}
    >
      <View style={styles.info}>
        <Text style={[styles.playerLabel, { color: accentColor }]} numberOfLines={1}>
          {playerLabel}
        </Text>
        <Text style={styles.teamName} numberOfLines={2}>
          {team.name}
        </Text>
        <Text style={styles.leagueName} numberOfLines={1}>
          {team.league} · {team.nation}
        </Text>
      </View>

      <View style={[styles.overallBadge, { borderColor: overallColor }]}>
        <Text style={[styles.overallText, { color: overallColor }]}>{team.overall}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    // Fits a two-line team name, so both cards always have the same height
    minHeight: 128,
    padding: spacing.md,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.lg,
    borderLeftWidth: 6,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  playerLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  teamName: {
    fontSize: fontSize.xl,
    color: colors.text,
    fontWeight: '800',
    lineHeight: 27,
  },
  leagueName: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  overallBadge: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  overallText: {
    fontSize: fontSize.xl,
    fontWeight: '900',
  },
})
