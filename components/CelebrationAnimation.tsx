import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { Sparkles } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

interface Confetti {
  id: number;
  x: number;
  color: string;
  size: number;
  animatedValue: Animated.Value;
  rotateValue: Animated.Value;
}

export default function CelebrationAnimation() {
  const [confetti, setConfetti] = useState<Confetti[]>([]);
  const scaleAnim = useState(new Animated.Value(0))[0];
  const pulseAnim = useState(new Animated.Value(1))[0];

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    const colors = ['#f59e0b', '#3b82f6', '#22c55e', '#8b5cf6', '#ef4444'];
    const newConfetti: Confetti[] = [];

    for (let i = 0; i < 30; i++) {
      const animatedValue = new Animated.Value(0);
      const rotateValue = new Animated.Value(0);

      newConfetti.push({
        id: i,
        x: Math.random() * width,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        animatedValue,
        rotateValue,
      });

      Animated.parallel([
        Animated.timing(animatedValue, {
          toValue: height,
          duration: 2000 + Math.random() * 1000,
          useNativeDriver: true,
        }),
        Animated.timing(rotateValue, {
          toValue: Math.random() > 0.5 ? 360 : -360,
          duration: 2000 + Math.random() * 1000,
          useNativeDriver: true,
        }),
      ]).start();
    }

    setConfetti(newConfetti);
  }, []);

  return (
    <View style={styles.container}>
      {confetti.map((piece) => (
        <Animated.View
          key={piece.id}
          style={[
            styles.confetti,
            {
              left: piece.x,
              width: piece.size,
              height: piece.size,
              backgroundColor: piece.color,
              transform: [
                { translateY: piece.animatedValue },
                {
                  rotate: piece.rotateValue.interpolate({
                    inputRange: [0, 360],
                    outputRange: ['0deg', '360deg'],
                  }),
                },
              ],
            },
          ]}
        />
      ))}

      <Animated.View
        style={[
          styles.messageContainer,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}>
        <Animated.View
          style={[styles.iconContainer, { transform: [{ scale: pulseAnim }] }]}>
          <Sparkles size={48} color="#f59e0b" />
        </Animated.View>
        <Text style={styles.congratsText}>PERFECT!</Text>
        <Text style={styles.subText}>All Questions Correct!</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  confetti: {
    position: 'absolute',
    top: -20,
    borderRadius: 2,
  },
  messageContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  iconContainer: {
    marginBottom: 16,
  },
  congratsText: {
    fontSize: 40,
    fontWeight: '700',
    color: '#f59e0b',
    marginBottom: 8,
  },
  subText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#64748b',
  },
});
