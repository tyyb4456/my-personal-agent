import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const SUGGESTIONS = [
  'Plan my day',
  'Search the web for the latest AI news',
  'Help me write a quick email',
  'Summarize this: ',
];

type EmptyStateProps = {
  agentName: string;
  onSuggestion: (text: string) => void;
};

export function EmptyState({ agentName, onSuggestion }: EmptyStateProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.hero, { backgroundColor: theme.accent }]}>
        <Text style={[styles.heroGlyph, { color: theme.accentText }]}>✦</Text>
      </View>

      <View style={styles.copy}>
        <Text style={[styles.title, { color: theme.text }]}>Hi, I&apos;m {agentName}.</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Ask me anything, plan your day, or have me look something up.
        </Text>
      </View>

      <View style={styles.suggestions}>
        {SUGGESTIONS.map((suggestion) => (
          <Pressable
            key={suggestion}
            onPress={() => onSuggestion(suggestion)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}>
            <Text style={[styles.chipLabel, { color: theme.text }]}>{suggestion}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
    paddingVertical: Spacing.six,
    paddingHorizontal: Spacing.two,
  },
  hero: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroGlyph: {
    fontSize: 30,
    fontWeight: '700',
  },
  copy: {
    alignItems: 'center',
    gap: Spacing.two,
    maxWidth: 460,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.two,
    maxWidth: 520,
  },
  chip: {
    borderRadius: Spacing.five,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  chipLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
});
