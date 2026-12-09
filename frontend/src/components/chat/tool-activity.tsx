import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AVATAR_GAP, AVATAR_SIZE } from './assistant-avatar';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ToolCallLike = { name: string; status?: string };

const LABELS: Record<string, string> = {
  internet_search: 'Searching the web',
  web_search: 'Searching the web',
  search: 'Searching',
  write_todos: 'Updating the plan',
  fetch_url: 'Reading a page',
  browser: 'Browsing',
  task: 'Running a subagent',
};

function humanize(name: string) {
  if (LABELS[name]) return LABELS[name];
  return name
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

type ToolActivityProps = {
  calls: readonly ToolCallLike[];
};

export function ToolActivity({ calls }: ToolActivityProps) {
  const theme = useTheme();
  const running = calls.filter((call) => call.status !== 'finished' && call.status !== 'error');

  if (running.length === 0) return null;

  return (
    <View style={styles.row}>
      {running.map((call, index) => (
        <View
          key={`${call.name}-${index}`}
          style={[
            styles.chip,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <ActivityIndicator size={12} color={theme.accent} />
          <Text style={[styles.label, { color: theme.textSecondary }]}>{humanize(call.name)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    paddingLeft: AVATAR_SIZE + AVATAR_GAP,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Spacing.five,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two + 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
});
