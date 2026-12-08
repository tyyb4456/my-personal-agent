import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Segment = { type: 'text' | 'code'; content: string; lang?: string };

/**
 * Split assistant text into plain text and fenced code blocks so code renders
 * in its own scrollable surface. Intentionally small: it covers the formatting
 * a chat answer actually uses without pulling in a full markdown engine.
 */
function parseSegments(text: string): Segment[] {
  const segments: Segment[] = [];
  const fence = /```([\w+-]*)\n?([\s\S]*?)```/g;
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = fence.exec(text)) !== null) {
    if (match.index > cursor) {
      segments.push({ type: 'text', content: text.slice(cursor, match.index) });
    }
    segments.push({
      type: 'code',
      lang: match[1] || undefined,
      content: match[2].replace(/\n$/, ''),
    });
    cursor = match.index + match[0].length;
  }

  if (cursor < text.length) {
    segments.push({ type: 'text', content: text.slice(cursor) });
  }

  return segments.length > 0 ? segments : [{ type: 'text', content: text }];
}

type MessageTextProps = {
  text: string;
  color: string;
};

export function MessageText({ text, color }: MessageTextProps) {
  const theme = useTheme();
  const segments = parseSegments(text);

  return (
    <View style={styles.container}>
      {segments.map((segment, index) =>
        segment.type === 'code' ? (
          <View
            key={index}
            style={[
              styles.codeBlock,
              { backgroundColor: theme.codeBackground, borderColor: theme.border },
            ]}>
            {segment.lang ? (
              <Text style={[styles.codeLang, { color: theme.textSecondary }]}>{segment.lang}</Text>
            ) : null}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Text selectable style={[styles.codeText, { color: theme.codeText }]}>
                {segment.content}
              </Text>
            </ScrollView>
          </View>
        ) : (
          <Text key={index} selectable style={[styles.body, { color }]}>
            {segment.content}
          </Text>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  body: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '400',
  },
  codeBlock: {
    borderRadius: Spacing.two,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    gap: Spacing.one,
  },
  codeLang: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  codeText: {
    fontFamily: Fonts.mono,
    fontSize: 13,
    lineHeight: 20,
  },
});
