import { Stack } from 'expo-router'
import { useFonts, Anton_400Regular } from '@expo-google-fonts/anton'
import { StatusBar } from 'expo-status-bar'
import { colors } from '@/constants/theme'

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Anton_400Regular })

  if (!fontsLoaded) return null

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="result" dangerouslySingular />
        <Stack.Screen name="history" />
        <Stack.Screen
          name="settings"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack>
    </>
  )
}
