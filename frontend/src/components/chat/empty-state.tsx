import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { AssistantAvatar } from './assistant-avatar';
import { ChevronRightIcon } from './icons';

import { Radius, Spacing } from '@/constants/theme';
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
  const { width } = useWindowDimensions();
  const twoColumn = width >= 600;

  return (
    <View style={styles.container}>
      <View style={styles.inner}>
        <AssistantAvatar size={60} variant="solid" />

        <View style={styles.copy}>
          <Text style={[styles.title, { color: theme.text }]}>
            Hi, I&apos;m {agentName}.
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Ask a question, plan your day, or have me look something up.
          </Text>
        </View>

        <View style={styles.suggestionsBlock}>
          <Text style={[styles.suggestionsLabel, { color: theme.textTertiary }]}>
            Try asking
          </Text>

          <View style={styles.suggestions}>
            {SUGGESTIONS.map((suggestion) => (
              <Pressable
                key={suggestion}
                onPress={() => onSuggestion(suggestion)}
                accessibilityRole="button"
                accessibilityLabel={suggestion}
                style={({ pressed }) => [
                  styles.card,
                  {
                    width: twoColumn ? '48.5%' : '100%',
                    backgroundColor: pressed ? theme.backgroundSelected : theme.surface,
                    borderColor: pressed ? theme.borderStrong : theme.border,
                  },
                ]}>
                <Text style={[styles.cardLabel, { color: theme.text }]} numberOfLines={2}>
                  {suggestion}
                </Text>
                <ChevronRightIcon size={16} color={theme.textTertiary} />
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.three,
  },
  inner: {
    width: '100%',
    maxWidth: 600,
    alignItems: 'center',
    gap: Spacing.four,
  },
  copy: {
    alignItems: 'center',
    gap: Spacing.two,
    maxWidth: 460,
  },
  title: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700',
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    letterSpacing: -0.1,
  },
  suggestionsBlock: {
    width: '100%',
    gap: Spacing.two + 2,
    marginTop: Spacing.one,
  },
  suggestionsLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.2,
    paddingHorizontal: Spacing.one,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two + 2,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: Spacing.three - 2,
    paddingHorizontal: Spacing.three,
    minHeight: 56,
  },
  cardLabel: {
    flex: 1,
    fontSize: 14.5,
    lineHeight: 20,
    fontWeight: '500',
    letterSpacing: -0.1,
  },
});
