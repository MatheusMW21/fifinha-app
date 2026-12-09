import React from 'react'
import { View, StyleSheet } from 'react-native'
import { FlagShape } from '@/constants/nations'

const WIDTH = 20
const HEIGHT = 14
const BAR = 3

export function Flag({ shape }: { shape: FlagShape }) {
  return (
    <View
      style={[styles.flag, { flexDirection: shape.direction }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {shape.stripes.map((stripe, index) => (
        <View key={index} style={{ flex: stripe.flex, backgroundColor: stripe.color }} />
      ))}
      {shape.cross && (
        <>
          <View
            style={[
              styles.bar,
              {
                left: shape.cross.x * WIDTH - BAR / 2,
                top: 0,
                width: BAR,
                height: HEIGHT,
                backgroundColor: shape.cross.color,
              },
            ]}
          />
          <View
            style={[
              styles.bar,
              {
                left: 0,
                top: (HEIGHT - BAR) / 2,
                width: WIDTH,
                height: BAR,
                backgroundColor: shape.cross.color,
              },
            ]}
          />
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  flag: {
    width: WIDTH,
    height: HEIGHT,
    borderRadius: 2,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  bar: {
    position: 'absolute',
  },
})
