import { type RefObject, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
} from 'react-native';

import { ArrowUpIcon, StopIcon } from './icons';

import { ChatContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ChatInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onStop: () => void;
  isStreaming: boolean;
  inputRef?: RefObject<TextInputInstance | null>;
};

const WEB_INPUT_STYLE =
  Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : undefined;

export function ChatInput({
  value,
  onChangeText,
  onSend,
  onStop,
  isStreaming,
  inputRef,
}: ChatInputProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const canSend = value.trim().length > 0 && !isStreaming;

  function handleKeyPress(event: TextInputKeyPressEvent) {
    if (Platform.OS !== 'web') return;
    const native = event.nativeEvent as typeof event.nativeEvent & { shiftKey?: boolean };
    if (native.key === 'Enter' && !native.shiftKey) {
      event.preventDefault();
      if (canSend) onSend();
    }
  }

  const buttonEnabled = isStreaming || canSend;

  return (
    <View style={[styles.wrapper, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
      <View style={styles.column}>
        <View
          style={[
            styles.field,
            {
              backgroundColor: theme.surfaceRaised,
              borderColor: focused ? theme.accent : theme.border,
              shadowColor: theme.shadow,
              shadowOpacity: focused ? 0.12 : 0.05,
              elevation: focused ? 3 : 0,
            },
          ]}>
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={onChangeText}
            onKeyPress={handleKeyPress}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Message your assistant…"
            placeholderTextColor={theme.textSecondary}
            selectionColor={theme.accent}
            multiline
            style={[styles.input, WEB_INPUT_STYLE, { color: theme.text }]}
            accessibilityLabel="Message input"
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isStreaming ? 'Stop response' : 'Send message'}
            accessibilityState={{ disabled: !buttonEnabled }}
            onPress={isStreaming ? onStop : onSend}
            disabled={!buttonEnabled}
            style={({ pressed }) => [
              styles.button,
              {
                backgroundColor: isStreaming ? theme.backgroundElement : theme.accent,
                opacity: buttonEnabled ? (pressed ? 0.7 : 1) : 0.4,
                transform: [{ scale: pressed && buttonEnabled ? 0.94 : 1 }],
              },
            ]}>
            {isStreaming ? (
              <StopIcon size={18} color={theme.text} />
            ) : (
              <ArrowUpIcon size={18} color={theme.accentText} />
            )}
          </Pressable>
        </View>

        {Platform.OS === 'web' ? (
          <Text style={[styles.hint, { color: theme.textTertiary }]}>
            {isStreaming
              ? 'Responding… press the square to stop'
              : 'Enter to send · Shift + Enter for a new line'}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
  },
  column: {
    width: '100%',
    maxWidth: ChatContentWidth,
    alignSelf: 'center',
    gap: Spacing.one + 2,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
    borderRadius: Radius.xl,
    borderWidth: 1,
    paddingLeft: Spacing.three,
    paddingRight: Spacing.one + 2,
    paddingVertical: Spacing.one + 2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 14,
  },
  input: {
    flex: 1,
    minHeight: 24,
    maxHeight: 168,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    fontSize: 16,
    lineHeight: 22,
    textAlignVertical: 'top',
  },
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
  },
  hint: {
    fontSize: 11,
    paddingHorizontal: Spacing.two,
    minHeight: 14,
  },
});
