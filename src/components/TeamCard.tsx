import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Team } from '../types'
import { colors, spacing, radius, fontSize, fonts } from '../constants/theme'
import { getNation } from '../constants/nations'
import { teamCode } from '../services/teamCode'
import { Flag } from './Flag'

interface TeamCardProps {
  team: Team
  playerLabel: string
  accentColor: string
}

function getOverallColor(overall: number): string {
  if (overall >= 90) return '#FFD700'
  if (overall >= 85) return colors.gold
  if (overall >= 80) return '#C0C0C0'
  if (overall >= 75) return '#CD9B50'
  return '#CD7F32'
}

export function TeamCard({ team, playerLabel, accentColor }: TeamCardProps) {
  const overallColor = getOverallColor(team.overall)
  const nation = getNation(team.nation)

  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`${playerLabel}: ${team.name}, overall ${team.overall}, ${team.league}, ${nation.name}`}
    >
      <View style={styles.topRow}>
        <View
          style={[styles.crest, { borderColor: accentColor, backgroundColor: `${accentColor}24` }]}
        >
          <Text style={[styles.crestText, { color: accentColor }]}>{teamCode(team.name)}</Text>
        </View>

        <Text style={[styles.playerLabel, { color: accentColor }]} numberOfLines={1}>
          {playerLabel}
        </Text>

        <View style={[styles.overallBadge, { borderColor: overallColor }]}>
          <Text style={[styles.overallLabel, { color: overallColor }]}>OVR</Text>
          <Text style={[styles.overallText, { color: overallColor }]}>{team.overall}</Text>
        </View>
      </View>

      {/* Fixed height fits two lines, so both cards always match */}
      <View style={styles.nameBox}>
        <Text style={styles.teamName} numberOfLines={2}>
          {team.name.toUpperCase()}
        </Text>
      </View>

      <View style={styles.metaRow}>
        {nation.flag && <Flag shape={nation.flag} />}
        <Text style={styles.meta} numberOfLines={1}>
          {team.league} · {nation.name}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg + 4,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md + 2,
    gap: spacing.sm + 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 2,
  },
  // Shield-like shape: square top, rounded bottom
  crest: {
    width: 52,
    height: 56,
    borderWidth: 2,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crestText: {
    fontFamily: fonts.display,
    fontSize: fontSize.md + 1,
    letterSpacing: 0.5,
  },
  playerLabel: {
    flex: 1,
    fontSize: fontSize.xs + 1,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  overallBadge: {
    width: 60,
    height: 60,
    borderRadius: radius.md + 4,
    borderWidth: 1.5,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overallLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  overallText: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 30,
  },
  nameBox: {
    height: 80,
    justifyContent: 'center',
  },
  teamName: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 39,
    letterSpacing: 0.5,
    color: colors.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 18,
  },
  meta: {
    flex: 1,
    fontSize: fontSize.sm,
    fontWeight: '500',
    color: colors.textSecondary,
  },
})
