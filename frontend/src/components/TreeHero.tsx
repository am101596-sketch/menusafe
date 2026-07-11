import React, { useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Stop } from "react-native-svg";
import { home } from "@/theme/colors";

const AnimatedG = Animated.createAnimatedComponent(View);

/**
 * A big friendly tree. The canopy sways slightly; the scan button sits on the
 * trunk. Sized to a given width; height is derived to keep proportions.
 */
export function TreeHero({
  width,
  onScanPress,
  scanning,
}: {
  width: number;
  onScanPress: () => void;
  scanning: boolean;
}) {
  const height = width * 1.15;
  const sway = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(sway, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(sway, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [sway]);

  useEffect(() => {
    if (scanning) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0, duration: 700, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulse.stopAnimation(() => pulse.setValue(0));
    }
  }, [scanning, pulse]);

  const canopyRotate = sway.interpolate({
    inputRange: [0, 1],
    outputRange: ["-2deg", "2deg"],
  });
  const buttonScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });

  return (
    <View style={{ width, height, alignItems: "center" }}>
      {/* Canopy (sways) */}
      <AnimatedG
        style={{
          position: "absolute",
          top: 0,
          width,
          height: height * 0.62,
          transform: [{ rotate: canopyRotate }],
        }}
      >
        <Svg width={width} height={height * 0.62} viewBox="0 0 300 200">
          <Defs>
            <LinearGradient id="leaf" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={home.canopy[4]} />
              <Stop offset="1" stopColor={home.canopy[2]} />
            </LinearGradient>
          </Defs>
          <Circle cx="150" cy="110" r="80" fill={home.canopy[1]} />
          <Circle cx="95" cy="120" r="60" fill={home.canopy[3]} />
          <Circle cx="205" cy="120" r="60" fill={home.canopy[0]} />
          <Circle cx="120" cy="70" r="58" fill="url(#leaf)" />
          <Circle cx="185" cy="72" r="56" fill={home.canopy[2]} />
          <Circle cx="150" cy="55" r="46" fill={home.canopy[4]} />
          {/* little highlights */}
          <Circle cx="120" cy="60" r="10" fill="rgba(255,255,255,0.25)" />
          <Circle cx="185" cy="66" r="8" fill="rgba(255,255,255,0.2)" />
        </Svg>
      </AnimatedG>

      {/* Trunk (static) */}
      <View style={{ position: "absolute", top: height * 0.5, width, height: height * 0.5 }}>
        <Svg width={width} height={height * 0.5} viewBox="0 0 300 150">
          <Defs>
            <LinearGradient id="bark" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={home.trunkDark} />
              <Stop offset="0.5" stopColor={home.trunk} />
              <Stop offset="1" stopColor={home.trunkDark} />
            </LinearGradient>
          </Defs>
          <Path
            d="M150 0 C140 0 132 6 130 30 C128 55 120 90 108 130 L150 150 L192 130 C180 90 172 55 170 30 C168 6 160 0 150 0 Z"
            fill="url(#bark)"
          />
          {/* roots */}
          <Path d="M108 130 C95 138 80 140 70 150 L108 150 Z" fill={home.trunkDark} />
          <Path d="M192 130 C205 138 220 140 230 150 L192 150 Z" fill={home.trunkDark} />
          <Ellipse cx="150" cy="70" rx="6" ry="10" fill="rgba(0,0,0,0.12)" />
        </Svg>
      </View>

      {/* Scan button, sitting on the trunk */}
      <Animated.View
        style={{
          position: "absolute",
          top: height * 0.58,
          transform: [{ scale: buttonScale }],
        }}
      >
        <Pressable
          onPress={onScanPress}
          disabled={scanning}
          style={({ pressed }) => [
            styles.scanButton,
            { opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <Text style={styles.scanEmoji}>{scanning ? "🍃" : "📷"}</Text>
          <Text style={styles.scanText}>{scanning ? "Reading menu…" : "Scan Menu"}</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: home.scanButton,
    paddingHorizontal: 26,
    paddingVertical: 16,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  scanEmoji: { fontSize: 22, marginRight: 10 },
  scanText: { color: home.scanButtonText, fontSize: 18, fontWeight: "800", letterSpacing: 0.3 },
});
