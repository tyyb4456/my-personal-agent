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

import { ChatInput } from './chat-input';
import { EmptyState } from './empty-state';
import { MessageBubble } from './message-bubble';
import { ToolActivity } from './tool-activity';
import { TypingIndicator } from './typing-indicator';

import { Spacing } from '@/constants/theme';
import { useChat } from '@/hooks/use-chat';
import { useTheme } from '@/hooks/use-theme';
import { AGENT_API_URL, AGENT_DISPLAY_NAME } from '@/lib/agent';

type ChatSessionProps = {
  onNewChat: () => void;
};

export function ChatSession({ onNewChat }: ChatSessionProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [input, setInput] = useState('');
  const scrollRef = useRef<ScrollViewInstance>(null);
  const inputRef = useRef<TextInputInstance>(null);
  const atBottom = useRef(true);

  const {
    messages,
    toolCalls,
    isLoading,
    error,
    send: sendChat,
    stop,
    reset,
  } = useChat();

  const visibleMessages = messages.filter(
    (message) => message.role === 'user' || message.text.trim().length > 0
  );

  const lastMessage = visibleMessages[visibleMessages.length - 1];
  const showTyping = isLoading && (!lastMessage || lastMessage.role === 'user');
  const errorText = error;

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    setInput('');
    atBottom.current = true;

    await sendChat(text);
  }, [input, isLoading, sendChat]);

  const handleSuggestion = useCallback((text: string) => {
    setInput(text);
    inputRef.current?.focus();
  }, []);

  const handleNewChat = useCallback(() => {
    stop();
    reset();
    onNewChat();
  }, [stop, reset, onNewChat]);

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    atBottom.current =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 24;
  }, []);

  const handleContentSizeChange = useCallback(() => {
    if (atBottom.current) {
      scrollRef.current?.scrollToEnd({ animated: true });
    }
  }, []);

  const isStreamingResponse = isLoading && lastMessage?.role === 'assistant';

  const status = errorText
    ? { label: 'Offline', color: '#E5484D' }
    : isLoading
      ? { label: 'Working', color: '#F5A623' }
      : { label: 'Online', color: '#30A46C' };

  const isEmpty = messages.length === 0 && !isLoading && !errorText;

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View
        style={[
          styles.header,
          {
            borderBottomColor: theme.border,
            paddingTop: Math.max(insets.top, Spacing.three),
          },
        ]}>
        <View style={styles.headerInner}>
          <View
            style={[
              styles.headerIcon,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            <Text style={[styles.headerGlyph, { color: theme.accent }]}>✦</Text>
          </View>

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
            <Text style={[styles.newChatLabel, { color: theme.text }]}>New chat</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.body}>
        {isEmpty ? (
          <EmptyState agentName={AGENT_DISPLAY_NAME} onSuggestion={handleSuggestion} />
        ) : (
          <ScrollView
            ref={scrollRef}
            onScroll={handleScroll}
            scrollEventThrottle={64}
            onContentSizeChange={handleContentSizeChange}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}>
            <View style={styles.column}>
              {visibleMessages.map((message, index) => (
                <MessageBubble
                  key={message.id}
                  role={message.role}
                  text={message.text}
                  streaming={isStreamingResponse && index === visibleMessages.length - 1}
                />
              ))}

              <ToolActivity calls={toolCalls} />

              {showTyping ? <TypingIndicator /> : null}

              {errorText ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorTitle}>Couldn&apos;t reach the agent</Text>
                  <Text style={styles.errorBody}>{errorText}</Text>
                  <Text style={styles.errorHint}>
                    Make sure `uv run mda dev` is running at {AGENT_API_URL}.
                  </Text>
                </View>
              ) : null}
            </View>
          </ScrollView>
        )}
      </View>

      <View style={{ paddingBottom: Math.max(insets.bottom, Spacing.two) }}>
        <ChatInput
          value={input}
          onChangeText={setInput}
          onSend={handleSend}
          onStop={stop}
          isStreaming={isLoading}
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
    maxWidth: 760,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerGlyph: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerText: {
    flex: 1,
    gap: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  newChatButton: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Spacing.five,
    paddingVertical: Spacing.one + 2,
    paddingHorizontal: Spacing.three,
  },
  newChatLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  body: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
  column: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    gap: Spacing.three,
  },
  errorBox: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(229, 72, 77, 0.5)',
    backgroundColor: 'rgba(229, 72, 77, 0.08)',
    borderRadius: Spacing.two,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  errorTitle: {
    color: '#E5484D',
    fontSize: 14,
    fontWeight: '700',
  },
  errorBody: {
    color: '#E5484D',
    fontSize: 13,
  },
  errorHint: {
    color: '#E5484D',
    fontSize: 12,
    opacity: 0.8,
  },
});
