import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * Large circular progress ring with gradient, glow effects, and smooth easing; optional pulse while running.
 */
export default function CircularProgressRing({
  size = 280,
  strokeWidth = 14,
  progress, // 0..1
  trackColor,
  progressColor,
  timeColor,
  label,
  timeText,
  isRunning = false,
}) {
  const half = size / 2;
  const r = half - strokeWidth / 2;
  const circumference = 2 * Math.PI * r;
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: progress,
      tension: 50,
      friction: 7,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const strokeDashoffset = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  // Create gradient colors based on progress color
  const gradientId = `gradient-${progressColor.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={progressColor} stopOpacity="1" />
            <Stop offset="100%" stopColor={progressColor} stopOpacity="0.7" />
          </LinearGradient>
        </Defs>
        {/* Track circle */}
        <Circle
          cx={half}
          cy={half}
          r={r}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle with gradient */}
        <AnimatedCircle
          cx={half}
          cy={half}
          r={r}
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${half}, ${half}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.label, { color: progressColor }]}>{label}</Text>
        <Text style={[styles.time, { color: timeColor }]}>{timeText}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  time: {
    fontSize: 52,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
  },
});
