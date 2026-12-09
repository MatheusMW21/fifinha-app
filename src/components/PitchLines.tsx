import React from 'react'
import { View, StyleSheet } from 'react-native'

const LINE = 'rgba(255,255,255,0.05)'

// Faint football pitch drawn behind the home screen
export function PitchLines() {
  return (
    <View
      style={styles.pitch}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.box, styles.topBox]} />
      <View style={styles.halfway} />
      <View style={styles.circle} />
      <View style={[styles.box, styles.bottomBox]} />
    </View>
  )
}

const styles = StyleSheet.create({
  pitch: {
    position: 'absolute',
    top: 24,
    right: 24,
    bottom: 24,
    left: 24,
    borderWidth: 2,
    borderColor: LINE,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halfway: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 2,
    backgroundColor: LINE,
  },
  circle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: LINE,
  },
  box: {
    position: 'absolute',
    width: '58%',
    height: 110,
    borderWidth: 2,
    borderColor: LINE,
  },
  topBox: {
    top: -2,
  },
  bottomBox: {
    bottom: -2,
  },
})
