// CompletedBanner.tsx
import React, { useRef, useEffect } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

export default function CompletedBanner({ allDone }: { allDone: boolean }) {
  const slideAnim = useRef(new Animated.Value(200)).current; // баннер справа
  const starsAnim = useRef(new Animated.Value(0)).current;   // звёздочки

 useEffect(() => {
    if (allDone) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start();
    } else {
      slideAnim.setValue(200);
    }
  }, [allDone]);

  {/*
  let loop: Animated.CompositeAnimation;
  if (allDone) {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 500,
      useNativeDriver: true,
    }).start();

    loop = Animated.loop(
      Animated.sequence([
        Animated.timing(starsAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(starsAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
      ])
    );
    loop.start();
  } else {
    slideAnim.setValue(200);
    starsAnim.setValue(0);
    loop?.stop();
  }

  return () => loop?.stop();
}, [allDone]);*/}

  if (!allDone) return null;  
  return (
    <Animated.View style={[styles.banner, { transform: [{ translateX: slideAnim }] }]}>
      <Text style={styles.bannerText}>✨ Alle Pläne wurden erfüllt !!!!</Text>
       {/*<Animated.View style={{ opacity: starsAnim, flexDirection: 'row', marginTop: 4 }}>
        <Text style={styles.star}>⭐</Text>
        <Text style={styles.star}>✨</Text>
        <Text style={styles.star}>🌟</Text>
      </Animated.View>  */}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: "absolute",
    right: 16,
   // top: 100,
    bottom: 80,
    backgroundColor: "#fffa",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  bannerText: { fontSize: 18, fontWeight: "700", color: "#d52090ff" },
  star: { fontSize: 22, marginHorizontal: 2 },
});
