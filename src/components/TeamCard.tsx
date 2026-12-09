import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Team } from '../types'
import { colors, spacing, radius, fontSize, fonts } from '../constants/theme'
import { getNation } from '../constants/nations'
import { teamCode } from '../services/teamCode'
import { Flag } from './Flag'

export type TeamCardStatus = 'waiting' | 'spinning' | 'revealed'

interface TeamCardProps {
  team: Team
  // waiting: nothing drawn yet; spinning: team is only flashing by in the roulette
  status?: TeamCardStatus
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

export function TeamCard({ team, playerLabel, accentColor, status = 'revealed' }: TeamCardProps) {
  const revealed = status === 'revealed'
  const waiting = status === 'waiting'
  const overallColor = revealed ? getOverallColor(team.overall) : colors.border
  const nation = getNation(team.nation)
  const statusLabel = waiting ? 'Aguardando' : revealed ? null : 'Sorteando…'
  const nameColor = revealed ? colors.text : waiting ? colors.border : colors.textSecondary
  const a11yLabel = revealed
    ? `${playerLabel}: ${team.name}, overall ${team.overall}, ${team.league}, ${nation.name}`
    : `${playerLabel}: ${statusLabel}`

  return (
    <View style={styles.card} accessible accessibilityLabel={a11yLabel}>
      <View style={styles.topRow}>
        <View
          style={[styles.crest, { borderColor: accentColor, backgroundColor: `${accentColor}24` }]}
        >
          <Text style={[styles.crestText, { color: accentColor }]}>
            {waiting ? '?' : teamCode(team.name)}
          </Text>
        </View>

        <View style={styles.labels}>
          <Text style={[styles.playerLabel, { color: accentColor }]} numberOfLines={1}>
            {playerLabel}
          </Text>
          {statusLabel && <Text style={styles.status}>{statusLabel}</Text>}
        </View>

        <View style={[styles.overallBadge, { borderColor: overallColor }]}>
          <Text
            style={[styles.overallLabel, { color: revealed ? overallColor : colors.textMuted }]}
          >
            OVR
          </Text>
          <Text style={[styles.overallText, { color: revealed ? overallColor : colors.textMuted }]}>
            {revealed ? team.overall : '--'}
          </Text>
        </View>
      </View>

      {/* Fixed height fits two lines, so both cards always match */}
      <View style={styles.nameBox}>
        <Text style={[styles.teamName, { color: nameColor }]} numberOfLines={2}>
          {waiting ? '—' : team.name.toUpperCase()}
        </Text>
      </View>

      <View style={styles.metaRow}>
        {!waiting && (
          <>
            {nation.flag && <Flag shape={nation.flag} />}
            <Text style={styles.meta} numberOfLines={1}>
              {team.league} · {nation.name}
            </Text>
          </>
        )}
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
  labels: {
    flex: 1,
    gap: 2,
  },
  status: {
    fontSize: fontSize.xs + 1,
    fontWeight: '600',
    color: colors.textMuted,
  },
  playerLabel: {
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
