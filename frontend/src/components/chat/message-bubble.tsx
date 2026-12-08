import { StyleSheet, Text, View } from 'react-native';

import { MessageText } from './message-text';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ChatRole = 'user' | 'assistant';

type MessageBubbleProps = {
  role: ChatRole;
  text: string;
  streaming?: boolean;
};

export function MessageBubble({ role, text, streaming }: MessageBubbleProps) {
  const theme = useTheme();
  const isUser = role === 'user';

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant]}>
      {!isUser ? <AssistantAvatar /> : null}

      <View
        style={[
          styles.bubble,
          isUser
            ? { backgroundColor: theme.accent, borderBottomRightRadius: Spacing.one }
            : {
                backgroundColor: theme.assistantBubble,
                borderColor: theme.border,
                borderWidth: StyleSheet.hairlineWidth,
                borderBottomLeftRadius: Spacing.one,
              },
        ]}>
        <MessageText text={text} color={isUser ? theme.accentText : theme.text} />
        {streaming ? <StreamingCaret color={isUser ? theme.accentText : theme.accent} /> : null}
      </View>
    </View>
  );
}

function AssistantAvatar() {
  const theme = useTheme();
  return (
    <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
      <Text style={[styles.avatarGlyph, { color: theme.accentText }]}>✦</Text>
    </View>
  );
}

function StreamingCaret({ color }: { color: string }) {
  return <View style={[styles.caret, { backgroundColor: color }]} />;
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
  },
  rowUser: {
    justifyContent: 'flex-end',
  },
  rowAssistant: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '86%',
    borderRadius: Spacing.four,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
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
  caret: {
    marginTop: Spacing.one,
    width: 8,
    height: 16,
    borderRadius: 2,
    opacity: 0.7,
  },
});
