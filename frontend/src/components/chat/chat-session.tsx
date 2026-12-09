import { useStream } from '@langchain/react';
import { HumanMessage, type BaseMessage } from '@langchain/core/messages';
import { useCallback, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  type TextInputInstance,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatHeader } from './chat-header';
import { ChatInput } from './chat-input';
import { EmptyState } from './empty-state';
import { Icon } from './icons';
import { MessageBubble } from './message-bubble';
import { ToolActivity } from './tool-activity';
import { TypingIndicator } from './typing-indicator';

import { ChatContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { AGENT_API_KEY, AGENT_API_URL, AGENT_DISPLAY_NAME, ASSISTANT_ID } from '@/lib/agent';

type ChatState = {
  messages: BaseMessage[];
};

type ChatSessionProps = {
  onNewChat: () => void;
};

export function ChatSession({ onNewChat }: ChatSessionProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [input, setInput] = useState('');
  const [showJump, setShowJump] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const inputRef = useRef<TextInputInstance>(null);
  const atBottom = useRef(true);

  const stream = useStream<ChatState>({
    apiUrl: AGENT_API_URL,
    assistantId: ASSISTANT_ID,
    apiKey: AGENT_API_KEY,
  });

  const messages = stream.messages.filter(
    (message) =>
      message.type === 'human' || (message.type === 'ai' && message.text.trim().length > 0)
  );

  const lastMessage = messages[messages.length - 1];
  const showTyping = stream.isLoading && (!lastMessage || lastMessage.type === 'human');
  const errorText = stream.error
    ? stream.error instanceof Error
      ? stream.error.message
      : String(stream.error)
    : null;

  const firstHuman = messages.find((message) => message.type === 'human');
  const conversationTitle = firstHuman
    ? firstHuman.text.replace(/\s+/g, ' ').trim().slice(0, 48) || 'New chat'
    : 'New chat';

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || stream.isLoading) return;

    setInput('');
    atBottom.current = true;
    setShowJump(false);

    try {
      await stream.submit({ messages: [new HumanMessage(text)] });
    } catch {
      // Failures are surfaced through `stream.error`.
    }
  }, [input, stream]);

  const retry = useCallback(() => {
    const lastHuman = [...messages].reverse().find((message) => message.type === 'human');
    if (!lastHuman || stream.isLoading) return;

    atBottom.current = true;
    setShowJump(false);
    void stream.submit({ messages: [new HumanMessage(lastHuman.text)] }).catch(() => {});
  }, [messages, stream]);

  const handleNewChat = useCallback(() => {
    void stream.stop().catch(() => {});
    onNewChat();
  }, [stream, onNewChat]);

  const handleShare = useCallback(async () => {
    const text = messages
      .map((message) => `${message.type === 'human' ? 'You' : AGENT_DISPLAY_NAME}: ${message.text}`)
      .join('\n\n');

    try {
      if (Platform.OS === 'web') {
        const nav = globalThis.navigator as Navigator & {
          share?: (data: { title?: string; text?: string }) => Promise<void>;
          clipboard?: { writeText: (value: string) => Promise<void> };
        };
        if (nav?.share) {
          await nav.share({ title: conversationTitle, text });
          return;
        }
        if (nav?.clipboard) {
          await nav.clipboard.writeText(text);
        }
        return;
      }
      await Share.share({ title: conversationTitle, message: text });
    } catch {
      // Sharing can be dismissed; nothing to do.
    }
  }, [messages, conversationTitle]);

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const atEnd = layoutMeasurement.height + contentOffset.y >= contentSize.height - 24;
    atBottom.current = atEnd;
    setShowJump(!atEnd);
  }, []);

  const handleContentSizeChange = useCallback(() => {
    if (atBottom.current) {
      scrollRef.current?.scrollToEnd({ animated: true });
    }
  }, []);

  const jumpToLatest = useCallback(() => {
    atBottom.current = true;
    setShowJump(false);
    scrollRef.current?.scrollToEnd({ animated: true });
  }, []);

  const isStreamingResponse = stream.isLoading && lastMessage?.type === 'ai';
  const isEmpty = messages.length === 0 && !stream.isLoading && !errorText;

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ChatHeader
        variant={isEmpty ? 'landing' : 'conversation'}
        title={conversationTitle}
        onNewChat={handleNewChat}
        onShare={isEmpty ? undefined : handleShare}
      />

      {isEmpty ? (
        <View style={[styles.landingBody, { paddingBottom: Math.max(insets.bottom, Spacing.three) }]}>
          <EmptyState>
            <ChatInput
              variant="landing"
              value={input}
              onChangeText={setInput}
              onSend={send}
              onStop={() => void stream.stop().catch(() => {})}
              isStreaming={stream.isLoading}
              inputRef={inputRef}
              onNewChat={handleNewChat}
            />
          </EmptyState>
        </View>
      ) : (
        <>
          <View style={styles.body}>
            <ScrollView
              ref={scrollRef}
              onScroll={handleScroll}
              scrollEventThrottle={64}
              onContentSizeChange={handleContentSizeChange}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollContent}>
              <View style={styles.column}>
                {messages.map((message, index) => {
                  const isLast = index === messages.length - 1;
                  return (
                    <MessageBubble
                      key={message.id ?? `message-${index}`}
                      role={message.type === 'human' ? 'user' : 'assistant'}
                      text={message.text}
                      streaming={isStreamingResponse && isLast}
                      onRetry={
                        isLast && message.type === 'ai' && !isStreamingResponse ? retry : undefined
                      }
                    />
                  );
                })}

                <ToolActivity calls={stream.toolCalls} />

                {showTyping ? <TypingIndicator /> : null}

                {errorText ? (
                  <View
                    style={[
                      styles.errorBox,
                      { backgroundColor: theme.dangerSoft, borderColor: theme.danger },
                    ]}>
                    <Text style={[styles.errorTitle, { color: theme.danger }]}>
                      Couldn&apos;t reach the agent
                    </Text>
                    <Text style={[styles.errorBody, { color: theme.textSecondary }]}>
                      {errorText}
                    </Text>
                    <Text style={[styles.errorHint, { color: theme.textTertiary }]}>
                      Make sure the agent server is running at {AGENT_API_URL}.
                    </Text>
                    <Pressable
                      onPress={retry}
                      accessibilityRole="button"
                      accessibilityLabel="Retry the last message"
                      style={({ pressed }) => [
                        styles.retryButton,
                        {
                          backgroundColor: pressed ? theme.backgroundSelected : theme.background,
                          borderColor: theme.border,
                        },
                      ]}>
                      <Text style={[styles.retryLabel, { color: theme.text }]}>Try again</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            </ScrollView>

            {showJump ? (
              <View pointerEvents="box-none" style={styles.jumpLayer}>
                <View pointerEvents="box-none" style={styles.jumpRow}>
                  <Pressable
                    onPress={jumpToLatest}
                    accessibilityRole="button"
                    accessibilityLabel="Scroll to latest message"
                    style={({ pressed }) => [
                      styles.jumpButton,
                      {
                        backgroundColor: theme.surfaceRaised,
                        borderColor: theme.border,
                        shadowColor: theme.shadow,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}>
                    <Icon name="chevronDown" size={18} color={theme.text} />
                  </Pressable>
                </View>
              </View>
            ) : null}
          </View>

          <View style={{ paddingBottom: Math.max(insets.bottom, Spacing.two) }}>
            <ChatInput
              variant="conversation"
              value={input}
              onChangeText={setInput}
              onSend={send}
              onStop={() => void stream.stop().catch(() => {})}
              isStreaming={stream.isLoading}
              inputRef={inputRef}
              onNewChat={handleNewChat}
            />
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  landingBody: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.four,
    paddingHorizontal: Spacing.three,
  },
  column: {
    width: '100%',
    maxWidth: ChatContentWidth,
    alignSelf: 'center',
    gap: Spacing.four,
  },
  jumpLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: Spacing.three,
    alignItems: 'center',
  },
  jumpRow: {
    width: '100%',
    maxWidth: ChatContentWidth,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  jumpButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 4,
  },
  errorBox: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.md,
    padding: Spacing.three,
    gap: Spacing.one + 2,
    alignItems: 'flex-start',
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  errorBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  errorHint: {
    fontSize: 12,
    lineHeight: 17,
  },
  retryButton: {
    marginTop: Spacing.one + 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.one + 2,
    paddingHorizontal: Spacing.three,
  },
  retryLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
});
