import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

import { FifaVersionPicker } from '@/components/FifaVersionPicker'
import { PitchLines } from '@/components/PitchLines'
import { useSessionStore } from '@/stores/sessionStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { getTeamsData } from '@/data'
import { buildPool, drawTeams } from '@/services/draw'
import { colors, spacing, radius, fontSize, fonts, touchTarget } from '@/constants/theme'
import { FifaVersion } from '@/types'
import * as haptics from '@/services/haptics'

export default function HomeScreen() {
  const selectedVersion = useSessionStore((s) => s.selectedVersion)
  const setVersion = useSessionStore((s) => s.setVersion)
  const setCurrentResult = useSessionStore((s) => s.setCurrentResult)
  const startTournament = useSessionStore((s) => s.startTournament)
  const advanceTournamentRound = useSessionStore((s) => s.advanceTournamentRound)
  const endTournament = useSessionStore((s) => s.endTournament)

  const ratingDiff = useSettingsStore((s) => s.ratingDiff)
  const leagueFilter = useSettingsStore((s) =>
    selectedVersion ? s.getLeagueFilter(selectedVersion) : null,
  )

  function alertNoData() {
    Alert.alert(
      'Versão indisponível',
      'Os times desta versão ainda não foram adicionados. Escolha outra versão.',
    )
  }

  function handleDraw() {
    if (!selectedVersion) return
    haptics.impact()
    const data = getTeamsData(selectedVersion)
    const outcome = drawTeams(data.teams, selectedVersion, {
      mode: 'quick-match',
      leagueFilter,
      ratingDiff,
    })

    if (!outcome.ok) {
      if (outcome.error === 'NO_DATA') {
        alertNoData()
        return
      }
      if (outcome.error === 'EMPTY_POOL') {
        Alert.alert(
          'Sem times disponíveis',
          'Nenhum time encontrado com os filtros selecionados. Ajuste as ligas nas configurações.',
        )
        return
      }
      if (outcome.error === 'NO_VALID_PAIR') {
        Alert.alert(
          'Diferença de rating inatingível',
          `Não foi possível encontrar dois times com diferença de até ${ratingDiff} ponto(s) para os filtros selecionados.\n\nTente aumentar a diferença ou usar "Livre" nas configurações.`,
        )
        return
      }
      return
    }

    endTournament()
    setCurrentResult(outcome.result)
    router.push('/result')
  }

  function handleStartTournament() {
    if (!selectedVersion) return
    haptics.impact()
    const data = getTeamsData(selectedVersion)
    const outcome = drawTeams(data.teams, selectedVersion, {
      mode: 'champions-league',
      leagueFilter: null,
      ratingDiff,
    })
    if (!outcome.ok) {
      if (outcome.error === 'NO_DATA') {
        alertNoData()
        return
      }
      if (outcome.error === 'EMPTY_POOL') {
        Alert.alert(
          'Sem times disponíveis',
          'Times da Copa dos Campeões não disponíveis para esta versão.',
        )
        return
      }
      Alert.alert(
        'Sem times suficientes',
        'Não foi possível iniciar o torneio com os filtros atuais.',
      )
      return
    }
    startTournament(selectedVersion, 'champions-league')
    advanceTournamentRound(outcome.result)
    setCurrentResult(outcome.result)
    router.push('/result')
  }

  const canDraw = !!selectedVersion

  const availableTeamsCount = selectedVersion
    ? (() => {
        const data = getTeamsData(selectedVersion)
        return buildPool(data.teams, selectedVersion, 'quick-match', leagueFilter).length
      })()
    : 0

  const ratingLabel = ratingDiff === 'free' ? 'Rating livre' : `Rating ±${ratingDiff}`
  const leaguesLabel = leagueFilter === null ? 'Todas as ligas' : `${leagueFilter.length} liga(s)`

  return (
    <SafeAreaView style={styles.safe}>
      <PitchLines />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => router.push('/history')}
            accessibilityRole="button"
            accessibilityLabel="Histórico de sorteios"
          >
            <Ionicons name="time-outline" size={22} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => router.push('/settings')}
            accessibilityRole="button"
            accessibilityLabel="Configurações"
          >
            <Ionicons name="options-outline" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={styles.kicker}>SORTEIO DE TIMES</Text>
          <Text style={styles.title} accessibilityRole="header">
            MATA-MATA
          </Text>
        </View>

        {/* Version Picker */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>VERSÃO DO JOGO</Text>
          <FifaVersionPicker
            selected={selectedVersion}
            onSelect={(v: FifaVersion) => setVersion(v)}
          />
        </View>

        {/* Config summary: information, only "Ajustar" is tappable */}
        {selectedVersion ? (
          <View style={styles.infoRow}>
            <View style={styles.infoTextRow}>
              <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.infoText} numberOfLines={1}>
                {ratingLabel} · {leaguesLabel} · {availableTeamsCount} times
              </Text>
            </View>
            <TouchableOpacity
              style={styles.adjustButton}
              onPress={() => router.push('/settings')}
              accessibilityRole="button"
              accessibilityHint="Abre as configurações"
            >
              <Text style={styles.adjustText}>Ajustar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.hint}>Selecione uma versão para continuar</Text>
        )}

        {/* Modes */}
        <View style={styles.modes}>
          <ModeCard
            variant="quick"
            icon="flash"
            title="PARTIDA RÁPIDA"
            subtitle="Um sorteio, um jogo"
            disabled={!canDraw}
            onPress={handleDraw}
          />
          <ModeCard
            variant="copa"
            icon="trophy-outline"
            title="COPA DOS CAMPEÕES"
            subtitle="Só a elite, sem repetir times"
            disabled={!canDraw}
            onPress={handleStartTournament}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

interface ModeCardProps {
  variant: 'quick' | 'copa'
  icon: React.ComponentProps<typeof Ionicons>['name']
  title: string
  subtitle: string
  disabled: boolean
  onPress: () => void
}

function ModeCard({ variant, icon, title, subtitle, disabled, onPress }: ModeCardProps) {
  const isQuick = variant === 'quick'
  return (
    <TouchableOpacity
      style={[
        styles.modeCard,
        isQuick ? styles.modeQuick : styles.modeCopa,
        disabled && styles.modeDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      accessibilityState={{ disabled }}
    >
      <View style={[styles.modeIcon, isQuick ? styles.modeIconQuick : styles.modeIconCopa]}>
        <Ionicons name={icon} size={24} color={isQuick ? colors.primary : colors.gold} />
      </View>
      <View style={styles.modeTexts}>
        <Text style={[styles.modeTitle, { color: isQuick ? colors.background : colors.gold }]}>
          {title}
        </Text>
        <Text
          style={[
            styles.modeSubtitle,
            { color: isQuick ? colors.background : colors.textSecondary },
          ]}
        >
          {subtitle}
        </Text>
      </View>
      <Ionicons
        name="chevron-forward"
        size={22}
        color={isQuick ? colors.background : colors.textSecondary}
      />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: spacing.md + 4,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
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
  titleSection: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  kicker: {
    fontSize: fontSize.xs + 1,
    fontWeight: '700',
    letterSpacing: 4,
    color: colors.primary,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 64,
    lineHeight: 76,
    letterSpacing: 1,
    color: colors.text,
  },
  section: {
    gap: spacing.md - 4,
  },
  sectionLabel: {
    fontSize: fontSize.xs + 1,
    fontWeight: '700',
    letterSpacing: 2,
    color: colors.textSecondary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md - 4,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceElevated,
    paddingTop: spacing.xs,
  },
  infoTextRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: fontSize.xs + 1,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  adjustButton: {
    minHeight: touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  adjustText: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.primary,
  },
  hint: {
    textAlign: 'center',
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  modes: {
    marginTop: 'auto',
    gap: spacing.md - 4,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.md + 4,
    borderRadius: radius.lg,
  },
  modeQuick: {
    backgroundColor: colors.primary,
  },
  modeCopa: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.gold,
  },
  modeDisabled: {
    opacity: 0.4,
  },
  modeIcon: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: radius.md + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeIconQuick: {
    backgroundColor: colors.background,
  },
  modeIconCopa: {
    backgroundColor: colors.goldSoft,
  },
  modeTexts: {
    flex: 1,
    gap: 2,
  },
  modeTitle: {
    fontFamily: fonts.display,
    fontSize: fontSize.xl,
    letterSpacing: 0.5,
  },
  modeSubtitle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
})
