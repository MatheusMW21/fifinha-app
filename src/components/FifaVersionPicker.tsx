import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { FifaVersion, FIFA_VERSIONS } from '../types'
import { colors, spacing, radius, fontSize, fonts } from '../constants/theme'

interface FifaVersionPickerProps {
  selected: FifaVersion | null
  onSelect: (version: FifaVersion) => void
}

export function FifaVersionPicker({ selected, onSelect }: FifaVersionPickerProps) {
  return (
    <View style={styles.grid}>
      {FIFA_VERSIONS.map(({ value, label, comingSoon }) => {
        const isSelected = selected === value
        return (
          <TouchableOpacity
            key={value}
            style={[
              styles.card,
              isSelected && styles.cardSelected,
              comingSoon && styles.cardDisabled,
            ]}
            onPress={() => onSelect(value)}
            disabled={comingSoon}
            activeOpacity={0.7}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected, disabled: !!comingSoon }}
          >
            <Text style={[styles.label, isSelected && styles.labelSelected]}>{label}</Text>
            {comingSoon && <Text style={styles.comingSoon}>EM BREVE</Text>}
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  card: {
    // 3 columns with gap: (100% - 2*gap) / 3, approximated with minWidth
    flexBasis: '30%',
    flexGrow: 1,
    minHeight: 64,
    paddingVertical: spacing.sm,
    gap: 2,
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md + 4,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  cardSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  cardDisabled: {
    backgroundColor: 'transparent',
    borderStyle: 'dashed',
  },
  label: {
    fontFamily: fonts.display,
    fontSize: fontSize.xl,
    letterSpacing: 1,
    color: colors.textSecondary,
  },
  labelSelected: {
    color: colors.primary,
  },
  comingSoon: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.textMuted,
  },
})
