import type { ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { SparkMark } from './icons';

import { Fonts, LandingContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type EmptyStateProps = {
  children?: ReactNode;
};

export function EmptyState({ children }: EmptyStateProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();

  const titleSize = width >= 980 ? 44 : width >= 640 ? 38 : 30;

  return (
    <View style={styles.container}>
      <View style={styles.inner}>
        <View style={styles.headline}>
          <SparkMark size={Math.round(titleSize * 0.98)} color={theme.accent} />
          <Text
            style={[
              styles.title,
              {
                color: theme.text,
                fontSize: titleSize,
                lineHeight: Math.round(titleSize * 1.14),
              },
            ]}>
            Let&apos;s have a think
          </Text>
        </View>

        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.six,
  },
  inner: {
    width: '100%',
    maxWidth: LandingContentWidth,
    gap: Spacing.five - 4,
  },
  headline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two + 4,
  },
  title: {
    fontFamily: Fonts.serif,
    fontWeight: '400',
    letterSpacing: -0.6,
  },
});
