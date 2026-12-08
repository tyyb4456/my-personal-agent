import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function TypingIndicator() {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
        <Text style={[styles.avatarGlyph, { color: theme.accentText }]}>✦</Text>
      </View>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: theme.assistantBubble,
            borderColor: theme.border,
          },
        ]}>
        <ActivityIndicator size="small" color={theme.textSecondary} />
        <Text style={[styles.label, { color: theme.textSecondary }]}>Thinking…</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  avatarGlyph: {
    fontSize: 14,
    fontWeight: '700',
  },
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Spacing.four,
    borderBottomLeftRadius: Spacing.one,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
});
