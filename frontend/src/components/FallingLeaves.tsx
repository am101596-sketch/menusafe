import React, { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { home } from "@/theme/colors";

interface LeafConfig {
  startX: number;
  drift: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
  rotateFrom: string;
  rotateTo: string;
  swayDir: 1 | -1;
}

/** A single small maple-ish leaf drawn as SVG so it scales crisply. */
function SvgLeaf({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 2C9 6 6 7 4 8c3 1 3 3 2 5 2-1 3 0 3 2 1-2 2-2 3 0 1-2 1-4 3-5 1 2 1 4 0 6 2-1 4-3 4-6-2-1-5-2-8-8-.3.5-1.3 1-2 0z"
        fill={color}
      />
      <Path d="M12 9v11" stroke="rgba(0,0,0,0.15)" strokeWidth={1} />
    </Svg>
  );
}

function AnimatedLeaf({ config, screenHeight }: { config: LeafConfig; screenHeight: number }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const run = () => {
      progress.setValue(0);
      Animated.timing(progress, {
        toValue: 1,
        duration: config.duration,
        delay: config.delay,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) run();
      });
    };
    run();
    return () => progress.stopAnimation();
  }, [config, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-40, screenHeight + 40],
  });
  const translateX = progress.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [
      0,
      config.swayDir * config.drift,
      0,
      -config.swayDir * config.drift,
      0,
    ],
  });
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [config.rotateFrom, config.rotateTo],
  });
  const opacity = progress.interpolate({
    inputRange: [0, 0.08, 0.9, 1],
    outputRange: [0, 1, 1, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.leaf,
        {
          left: config.startX,
          opacity,
          transform: [{ translateY }, { translateX }, { rotate }],
        },
      ]}
    >
      <SvgLeaf size={config.size} color={config.color} />
    </Animated.View>
  );
}

export function FallingLeaves({
  count = 14,
  width,
  height,
}: {
  count?: number;
  width: number;
  height: number;
}) {
  const leaves = useMemo<LeafConfig[]>(() => {
    return Array.from({ length: count }).map(() => {
      const spin = 180 + Math.round(Math.random() * 360);
      return {
        startX: Math.random() * width,
        drift: 20 + Math.random() * 60,
        size: 16 + Math.random() * 18,
        duration: 6000 + Math.random() * 6000,
        delay: Math.random() * 6000,
        color: home.leafColors[Math.floor(Math.random() * home.leafColors.length)],
        rotateFrom: "0deg",
        rotateTo: `${spin}deg`,
        swayDir: Math.random() > 0.5 ? 1 : -1,
      };
    });
  }, [count, width]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {leaves.map((config, i) => (
        <AnimatedLeaf key={i} config={config} screenHeight={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  leaf: { position: "absolute", top: 0 },
});
