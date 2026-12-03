import * as Haptics from 'expo-haptics'

// Haptics are decorative: if the device doesn't support them, the app must keep working
export function impact() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {})
}

export function warning() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {})
}
