import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { AssistantAvatar, AVATAR_GAP } from './assistant-avatar';
import { MessageText } from './message-text';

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
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [progress]);

  const animatedStyle = {
    opacity: progress,
    transform: [
      {
        translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }),
      },
    ],
  };

  return (
    <Animated.View
      style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant, animatedStyle]}>
      {isUser ? (
        <View style={[styles.userBubble, { backgroundColor: theme.userBubble }]}>
          <MessageText text={text} color={theme.userBubbleText} />
        </View>
      ) : (
        <>
          <AssistantAvatar />
          <View style={styles.assistantContent}>
            <MessageText text={text} color={theme.text} streaming={streaming} />
          </View>
        </>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    gap: AVATAR_GAP,
  },
  rowUser: {
    justifyContent: 'flex-end',
  },
  rowAssistant: {
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  userBubble: {
    maxWidth: '82%',
    borderRadius: 20,
    borderBottomRightRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  assistantContent: {
    flex: 1,
    paddingTop: 2,
  },
});
