import { useStream } from '@langchain/react';
import { HumanMessage, type BaseMessage } from '@langchain/core/messages';
import { useCallback, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  type TextInputInstance,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AssistantAvatar } from './assistant-avatar';
import { ChatInput } from './chat-input';
import { EmptyState } from './empty-state';
import { ChevronDownIcon, PlusIcon } from './icons';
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

  const handleSuggestion = useCallback((text: string) => {
    setInput(text);
    inputRef.current?.focus();
  }, []);

  const handleNewChat = useCallback(() => {
    void stream.stop().catch(() => {});
    onNewChat();
  }, [stream, onNewChat]);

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

  const status = errorText
    ? { label: 'Offline', color: theme.danger }
    : stream.isLoading
      ? { label: 'Working', color: theme.accent }
      : { label: 'Online', color: theme.success };

  const isEmpty = messages.length === 0 && !stream.isLoading && !errorText;

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View
        style={[
          styles.header,
          {
            borderBottomColor: theme.border,
            paddingTop: Math.max(insets.top, Spacing.two),
          },
        ]}>
        <View style={styles.headerInner}>
          <AssistantAvatar size={36} variant="solid" />

          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
              {AGENT_DISPLAY_NAME}
            </Text>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: status.color }]} />
              <Text style={[styles.statusLabel, { color: theme.textSecondary }]}>
                {status.label}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={handleNewChat}
            accessibilityRole="button"
            accessibilityLabel="Start a new chat"
            style={({ pressed }) => [
              styles.newChatButton,
              {
                borderColor: theme.border,
                backgroundColor: pressed ? theme.backgroundElement : 'transparent',
              },
            ]}>
            <PlusIcon size={15} color={theme.text} />
            <Text style={[styles.newChatLabel, { color: theme.text }]}>New chat</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.body}>
        {isEmpty ? (
          <EmptyState agentName={AGENT_DISPLAY_NAME} onSuggestion={handleSuggestion} />
        ) : (
          <>
            <ScrollView
              ref={scrollRef}
              onScroll={handleScroll}
              scrollEventThrottle={64}
              onContentSizeChange={handleContentSizeChange}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollContent}>
              <View style={styles.column}>
                {messages.map((message, index) => (
                  <MessageBubble
                    key={message.id ?? `message-${index}`}
                    role={message.type === 'human' ? 'user' : 'assistant'}
                    text={message.text}
                    streaming={isStreamingResponse && index === messages.length - 1}
                  />
                ))}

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
                    <ChevronDownIcon size={18} color={theme.text} />
                  </Pressable>
                </View>
              </View>
            ) : null}
          </>
        )}
      </View>

      <View style={{ paddingBottom: Math.max(insets.bottom, Spacing.two) }}>
        <ChatInput
          value={input}
          onChangeText={setInput}
          onSend={send}
          onStop={() => void stream.stop().catch(() => {})}
          isStreaming={stream.isLoading}
          inputRef={inputRef}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingBottom: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  headerInner: {
    width: '100%',
    maxWidth: ChatContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 4,
  },
  headerText: {
    flex: 1,
    gap: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one + 2,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  newChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one + 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.one + 3,
    paddingHorizontal: Spacing.three - 4,
  },
  newChatLabel: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  body: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.three,
  },
  column: {
    width: '100%',
    maxWidth: ChatContentWidth,
    alignSelf: 'center',
    gap: 20,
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
