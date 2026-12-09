import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';

import { AssistantAvatar, AVATAR_GAP } from './assistant-avatar';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function TypingIndicator() {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      <AssistantAvatar />
      <View style={styles.content}>
        <Dots color={theme.accent} />
        <Text style={[styles.label, { color: theme.textSecondary }]}>Thinking…</Text>
      </View>
    </View>
  );
}

function Dots({ color }: { color: string }) {
  const [values] = useState(() => [
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]);

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const loops = values.map((value, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 140),
          Animated.timing(value, { toValue: 1, duration: 340, useNativeDriver }),
          Animated.timing(value, { toValue: 0, duration: 340, useNativeDriver }),
          Animated.delay((values.length - 1 - index) * 140),
        ])
      )
    );

    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [values]);

  return (
    <View style={styles.dots}>
      {values.map((value, index) => (
        <Animated.View
          key={index}
          style={[
            styles.dot,
            {
              backgroundColor: color,
              opacity: value.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
              transform: [
                {
                  translateY: value.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }),
                },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: AVATAR_GAP,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 2,
    paddingTop: 5,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
});
