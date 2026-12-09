import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Theme = ReturnType<typeof useTheme>;

type Segment =
  | { type: 'text'; content: string }
  | { type: 'code'; content: string; lang?: string };

type Block =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: number; text: string }
  | { type: 'code'; content: string; lang?: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'divider' };

type InlineToken =
  | { type: 'text'; content: string }
  | { type: 'code'; content: string }
  | { type: 'bold'; content: string }
  | { type: 'italic'; content: string }
  | { type: 'link'; content: string; href: string };

const FENCE = '```';

/**
 * Split text into prose and fenced code. Tolerant of an unterminated fence so
 * a streaming response still renders its code in a code surface instead of
 * showing raw backticks.
 */
function parseSegments(text: string): Segment[] {
  const segments: Segment[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    const open = text.indexOf(FENCE, cursor);
    if (open === -1) {
      segments.push({ type: 'text', content: text.slice(cursor) });
      break;
    }

    if (open > cursor) {
      segments.push({ type: 'text', content: text.slice(cursor, open) });
    }

    const afterFence = text.slice(open + FENCE.length);
    const newlineIndex = afterFence.indexOf('\n');
    const firstLine = newlineIndex === -1 ? afterFence : afterFence.slice(0, newlineIndex);

    let lang = '';
    let contentStart: number;
    if (/^[\w+-]*$/.test(firstLine)) {
      lang = firstLine.trim();
      contentStart =
        newlineIndex === -1 ? text.length : open + FENCE.length + newlineIndex + 1;
    } else {
      contentStart = open + FENCE.length;
    }

    const close = text.indexOf(FENCE, contentStart);
    if (close === -1) {
      segments.push({
        type: 'code',
        lang: lang || undefined,
        content: text.slice(contentStart),
      });
      cursor = text.length;
      break;
    }

    segments.push({
      type: 'code',
      lang: lang || undefined,
      content: text.slice(contentStart, close).replace(/\n$/, ''),
    });
    cursor = close + FENCE.length;
  }

  return segments;
}

function parseBlocks(text: string): Block[] {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    blocks.push({ type: 'paragraph', text: paragraph.join(' ').trim() });
    paragraph = [];
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === '') {
      flushParagraph();
      i += 1;
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed);
    if (heading) {
      flushParagraph();
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2].trim() });
      i += 1;
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushParagraph();
      blocks.push({ type: 'divider' });
      i += 1;
      continue;
    }

    if (/^>\s?/.test(trimmed)) {
      flushParagraph();
      const quote: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quote.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'quote', text: quote.join(' ').trim() });
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed)) {
      flushParagraph();
      const items: string[] = [];
      while (i < lines.length) {
        const current = lines[i].trim();
        if (/^[-*+]\s+/.test(current)) {
          items.push(current.replace(/^[-*+]\s+/, ''));
          i += 1;
        } else if (/^\s{2,}\S/.test(lines[i])) {
          items[items.length - 1] = `${items[items.length - 1]} ${current}`;
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: 'list', ordered: false, items });
      continue;
    }

    if (/^\d+[.)]\s+/.test(trimmed)) {
      flushParagraph();
      const items: string[] = [];
      while (i < lines.length) {
        const current = lines[i].trim();
        const numbered = /^\d+[.)]\s+(.*)$/.exec(current);
        if (numbered) {
          items.push(numbered[1]);
          i += 1;
        } else if (/^\s{2,}\S/.test(lines[i])) {
          items[items.length - 1] = `${items[items.length - 1]} ${current}`;
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: 'list', ordered: true, items });
      continue;
    }

    paragraph.push(trimmed);
    i += 1;
  }

  flushParagraph();
  return blocks.length > 0 ? blocks : [{ type: 'paragraph', text }];
}

function parseInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern =
    /(`[^`]+`)|(\*\*[^*]+\*\*)|(__[^_]+__)|(\*[^*]+\*)|(_[^_]+_)|(\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', content: text.slice(lastIndex, match.index) });
    }

    const token = match[0];
    if (token.startsWith('`')) {
      tokens.push({ type: 'code', content: token.slice(1, -1) });
    } else if (token.startsWith('**') || token.startsWith('__')) {
      tokens.push({ type: 'bold', content: token.slice(2, -2) });
    } else if (token.startsWith('*') || token.startsWith('_')) {
      tokens.push({ type: 'italic', content: token.slice(1, -1) });
    } else {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (link) {
        tokens.push({ type: 'link', content: link[1], href: link[2] });
      } else {
        tokens.push({ type: 'text', content: token });
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', content: text.slice(lastIndex) });
  }

  return tokens;
}

function renderInline(
  text: string,
  theme: Theme,
  keyPrefix: string,
  caret = false
): ReactNode[] {
  const nodes: ReactNode[] = parseInline(text).map((token, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (token.type) {
      case 'bold':
        return (
          <Text key={key} style={styles.bold}>
            {token.content}
          </Text>
        );
      case 'italic':
        return (
          <Text key={key} style={styles.italic}>
            {token.content}
          </Text>
        );
      case 'code':
        return (
          <Text key={key} style={[styles.inlineCode, { backgroundColor: theme.backgroundElement }]}>
            {token.content}
          </Text>
        );
      case 'link':
        return (
          <Text
            key={key}
            style={[styles.link, { color: theme.accent }]}
            onPress={() => {
              void Linking.openURL(token.href).catch(() => {});
            }}>
            {token.content}
          </Text>
        );
      default:
        return <Text key={key}>{token.content}</Text>;
    }
  });

  if (caret) {
    nodes.push(<Caret key={`${keyPrefix}-caret`} color={theme.accent} />);
  }

  return nodes;
}

function Caret({ color }: { color: string }) {
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.15, duration: 520, useNativeDriver }),
        Animated.timing(opacity, { toValue: 1, duration: 520, useNativeDriver }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return <Animated.Text style={[styles.caret, { color, opacity }]}>{'▍'}</Animated.Text>;
}

type MessageTextProps = {
  text: string;
  color: string;
  streaming?: boolean;
  serif?: boolean;
};

export function MessageText({ text, color, streaming, serif }: MessageTextProps) {
  const theme = useTheme();
  const segments = parseSegments(text);
  const bodyFont = serif ? styles.serif : null;

  return (
    <View style={styles.container}>
      {segments.map((segment, segmentIndex) => {
        const isLastSegment = segmentIndex === segments.length - 1;

        if (segment.type === 'code') {
          return (
            <View
              key={`segment-${segmentIndex}`}
              style={[
                styles.codeBlock,
                { backgroundColor: theme.codeBackground, borderColor: theme.codeHeader },
              ]}>
              {segment.lang ? (
                <View style={[styles.codeHeader, { borderBottomColor: theme.codeHeader }]}>
                  <Text style={[styles.codeLang, { color: theme.codeText }]}>{segment.lang}</Text>
                </View>
              ) : null}
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <Text selectable style={[styles.codeText, { color: theme.codeText }]}>
                  {segment.content}
                </Text>
              </ScrollView>
            </View>
          );
        }

        const blocks = parseBlocks(segment.content);
        return (
          <View key={`segment-${segmentIndex}`} style={styles.blocks}>
            {blocks.map((block, blockIndex) => {
              const isLastBlock = blockIndex === blocks.length - 1;
              const caret = Boolean(streaming) && isLastSegment && isLastBlock;
              const key = `block-${blockIndex}`;

              switch (block.type) {
                case 'heading': {
                  const headingStyle =
                    block.level <= 1
                      ? styles.heading1
                      : block.level === 2
                        ? styles.heading2
                        : styles.heading3;
                  return (
                    <Text
                      key={key}
                      selectable
                      accessibilityRole="header"
                      style={[headingStyle, bodyFont, { color }]}>
                      {renderInline(block.text, theme, `${key}-h`, caret)}
                    </Text>
                  );
                }
                case 'divider':
                  return (
                    <View
                      key={key}
                      style={[styles.divider, { backgroundColor: theme.border }]}
                    />
                  );
                case 'quote':
                  return (
                    <View
                      key={key}
                      style={[
                        styles.quote,
                        { backgroundColor: theme.surface, borderColor: theme.border },
                      ]}>
                      <Text
                        selectable
                        style={[styles.quoteText, bodyFont, { color: theme.textSecondary }]}>
                        {renderInline(block.text, theme, `${key}-q`, caret)}
                      </Text>
                    </View>
                  );
                case 'list':
                  return (
                    <View key={key} style={styles.list}>
                      {block.items.map((item, itemIndex) => (
                        <View key={`${key}-${itemIndex}`} style={styles.listRow}>
                          <Text
                            selectable
                            style={[styles.marker, { color: theme.textTertiary }]}>
                            {block.ordered ? `${itemIndex + 1}.` : '•'}
                          </Text>
                          <Text
                            selectable
                            style={[styles.paragraph, styles.listText, bodyFont, { color }]}>
                            {renderInline(
                              item,
                              theme,
                              `${key}-${itemIndex}`,
                              caret && itemIndex === block.items.length - 1
                            )}
                          </Text>
                        </View>
                      ))}
                    </View>
                  );
                case 'paragraph':
                  return (
                    <Text key={key} selectable style={[styles.paragraph, bodyFont, { color }]}>
                      {renderInline(block.text, theme, `${key}-p`, caret)}
                    </Text>
                  );
                default:
                  return null;
              }
            })}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.three,
  },
  blocks: {
    gap: Spacing.two + 4,
  },
  serif: {
    fontFamily: Fonts.serif,
    letterSpacing: -0.05,
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 25,
    letterSpacing: -0.1,
  },
  heading1: {
    fontSize: 20,
    lineHeight: 27,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  heading2: {
    fontSize: 18,
    lineHeight: 25,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  heading3: {
    fontSize: 16.5,
    lineHeight: 23,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  bold: {
    fontWeight: '700',
  },
  italic: {
    fontStyle: 'italic',
  },
  inlineCode: {
    fontFamily: Fonts.mono,
    fontSize: 14,
    borderRadius: 5,
    paddingHorizontal: 4,
  },
  link: {
    textDecorationLine: 'underline',
  },
  caret: {
    fontSize: 15,
  },
  list: {
    gap: Spacing.one + 2,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  marker: {
    fontSize: 15,
    lineHeight: 25,
    minWidth: 16,
    textAlign: 'right',
  },
  listText: {
    flex: 1,
  },
  quote: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Spacing.two + 2,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
  },
  quoteText: {
    fontSize: 15,
    lineHeight: 23,
    fontStyle: 'italic',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
  },
  codeBlock: {
    borderRadius: Spacing.two + 4,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  codeHeader: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  codeLang: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
    opacity: 0.7,
    textTransform: 'uppercase',
  },
  codeText: {
    fontFamily: Fonts.mono,
    fontSize: 13,
    lineHeight: 21,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 4,
  },
});
