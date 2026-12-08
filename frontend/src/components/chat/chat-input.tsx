import { type RefObject } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  View,
} from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ChatInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onStop: () => void;
  isStreaming: boolean;
  inputRef?: RefObject<TextInputInstance | null>;
};

export function ChatInput({
  value,
  onChangeText,
  onSend,
  onStop,
  isStreaming,
  inputRef,
}: ChatInputProps) {
  const theme = useTheme();
  const canSend = value.trim().length > 0 && !isStreaming;

  function handleKeyPress(event: TextInputKeyPressEvent) {
    if (Platform.OS !== 'web') return;
    const native = event.nativeEvent as typeof event.nativeEvent & { shiftKey?: boolean };
    if (native.key === 'Enter' && !native.shiftKey) {
      event.preventDefault();
      if (canSend) onSend();
    }
  }

  return (
    <View style={[styles.wrapper, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
      <View style={styles.column}>
        <View
          style={[
            styles.field,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={onChangeText}
            onKeyPress={handleKeyPress}
            placeholder="Message your assistant…"
            placeholderTextColor={theme.textSecondary}
            multiline
            style={[styles.input, { color: theme.text }]}
            accessibilityLabel="Message input"
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isStreaming ? 'Stop response' : 'Send message'}
            onPress={isStreaming ? onStop : onSend}
            disabled={!isStreaming && !canSend}
            style={({ pressed }) => [
              styles.button,
              {
                backgroundColor: theme.accent,
                opacity: (isStreaming || canSend) ? (pressed ? 0.75 : 1) : 0.35,
              },
            ]}>
            {isStreaming ? (
              <View style={[styles.stopGlyph, { backgroundColor: theme.accentText }]} />
            ) : (
              <Text style={[styles.sendGlyph, { color: theme.accentText }]}>↑</Text>
            )}
          </Pressable>
        </View>

        <Text style={[styles.hint, { color: theme.textSecondary }]}>
          {isStreaming ? 'Responding…' : 'Enter to send · Shift + Enter for a new line'}
        </Text>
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
    maxWidth: 760,
    alignSelf: 'center',
    gap: Spacing.one,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
    borderRadius: Spacing.four,
    borderWidth: StyleSheet.hairlineWidth,
    paddingLeft: Spacing.three,
    paddingRight: Spacing.one,
    paddingVertical: Spacing.one,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 160,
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
    marginBottom: 4,
  },
  sendGlyph: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '800',
  },
  stopGlyph: {
    width: 11,
    height: 11,
    borderRadius: 2,
  },
  hint: {
    fontSize: 11,
    paddingHorizontal: Spacing.two,
    minHeight: 14,
  },
});
