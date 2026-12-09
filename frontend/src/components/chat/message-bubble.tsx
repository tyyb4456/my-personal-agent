import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Clipboard,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { Icon, type IconName } from './icons';
import { MessageText } from './message-text';

import { useTheme } from '@/hooks/use-theme';

export type ChatRole = 'user' | 'assistant';

type MessageBubbleProps = {
  role: ChatRole;
  text: string;
  streaming?: boolean;
  onRetry?: () => void;
};

export function MessageBubble({ role, text, streaming, onRetry }: MessageBubbleProps) {
  const theme = useTheme();
  const isUser = role === 'user';
  const [progress] = useState(() => new Animated.Value(0));
  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [progress]);

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    []
  );

  const animatedStyle = {
    opacity: progress,
    transform: [
      {
        translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }),
      },
    ],
  };

  function handleCopy() {
    try {
      Clipboard.setString(text);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access can be blocked by the browser.
    }
  }

  function handleSpeak() {
    if (Platform.OS !== 'web' || typeof speechSynthesis === 'undefined') return;
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }

  const showActions = !isUser && !streaming;

  return (
    <Animated.View
      style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant, animatedStyle]}>
      {isUser ? (
        <View style={[styles.userBubble, { backgroundColor: theme.userBubble }]}>
          <MessageText text={text} color={theme.userBubbleText} />
        </View>
      ) : (
        <View style={styles.assistantContent}>
          <MessageText text={text} color={theme.text} streaming={streaming} serif />

          {showActions ? (
            <View style={styles.actions}>
              <MessageAction
                icon={copied ? 'check' : 'copy'}
                label={copied ? 'Copied' : 'Copy response'}
                onPress={handleCopy}
                active={copied}
              />
              {Platform.OS === 'web' ? (
                <MessageAction icon="volume" label="Read aloud" onPress={handleSpeak} />
              ) : null}
              <MessageAction
                icon="thumbUp"
                label="Good response"
                onPress={() => setVote(vote === 'up' ? null : 'up')}
                active={vote === 'up'}
              />
              <MessageAction
                icon="thumbDown"
                label="Bad response"
                onPress={() => setVote(vote === 'down' ? null : 'down')}
                active={vote === 'down'}
              />
              {onRetry ? (
                <MessageAction icon="retry" label="Regenerate response" onPress={onRetry} />
              ) : null}
            </View>
          ) : null}
        </View>
      )}
    </Animated.View>
  );
}

function MessageAction({
  icon,
  label,
  onPress,
  active,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.actionButton,
        pressed ? { backgroundColor: theme.backgroundElement } : null,
      ]}>
      <Icon name={icon} size={17} color={active ? theme.accent : theme.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
  },
  rowUser: {
    justifyContent: 'flex-end',
  },
  rowAssistant: {
    justifyContent: 'flex-start',
  },
  userBubble: {
    maxWidth: '82%',
    borderRadius: 18,
    borderBottomRightRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  assistantContent: {
    width: '100%',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
    paddingLeft: 1,
  },
  actionButton: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
