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
  useWindowDimensions,
  View,
} from 'react-native';

import { Icon, type IconName } from './icons';

import { ChatContentWidth, LandingContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { AGENT_DISPLAY_NAME, AGENT_EFFORT_LABEL, AGENT_MODEL_LABEL } from '@/lib/agent';

type ChatInputVariant = 'landing' | 'conversation';

type ChatInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onStop: () => void;
  isStreaming: boolean;
  inputRef?: RefObject<TextInputInstance | null>;
  variant?: ChatInputVariant;
  onNewChat?: () => void;
};

const WEB_INPUT_STYLE =
  Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : undefined;

const MODEL_LABEL = `${AGENT_MODEL_LABEL} ${AGENT_EFFORT_LABEL}`;

export function ChatInput({
  value,
  onChangeText,
  onSend,
  onStop,
  isStreaming,
  inputRef,
  variant = 'conversation',
  onNewChat,
}: ChatInputProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const [focused, setFocused] = useState(false);
  const [mode, setMode] = useState<'chat' | 'cowork'>('chat');

  const landing = variant === 'landing';
  const canSend = value.trim().length > 0 && !isStreaming;
  const showSend = isStreaming || canSend;
  const showInlineModel = landing && width >= 560;
  const showFooterModel = !landing && width >= 560;

  function handleKeyPress(event: TextInputKeyPressEvent) {
    if (Platform.OS !== 'web') return;
    const native = event.nativeEvent as typeof event.nativeEvent & { shiftKey?: boolean };
    if (native.key === 'Enter' && !native.shiftKey) {
      event.preventDefault();
      if (canSend) onSend();
    }
  }

  const plusButton = (
    <ControlButton icon="plus" label="Start a new chat" size={20} onPress={onNewChat} />
  );

  const trailingControls = (
    <>
      <View style={styles.voiceGroup}>
        <ControlButton icon="mic" label="Use voice" size={20} />
        <ControlButton icon="chevronDown" label="Voice options" size={14} compact />
      </View>

      <ControlButton icon="audio" label="Start audio mode" size={20} />

      {showSend ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isStreaming ? 'Stop response' : 'Send message'}
          onPress={isStreaming ? onStop : onSend}
          disabled={!isStreaming && !canSend}
          style={({ pressed }) => [
            styles.sendButton,
            {
              backgroundColor: isStreaming ? theme.backgroundSelected : theme.accent,
              opacity: pressed ? 0.75 : 1,
              transform: [{ scale: pressed ? 0.94 : 1 }],
            },
          ]}>
          <Icon
            name={isStreaming ? 'stop' : 'arrowUp'}
            size={16}
            color={isStreaming ? theme.text : theme.accentText}
          />
        </Pressable>
      ) : null}
    </>
  );

  return (
    <View style={[styles.wrapper, landing ? styles.wrapperLanding : null]}>
      <View
        style={[
          styles.column,
          { maxWidth: landing ? LandingContentWidth : ChatContentWidth },
        ]}>
        <View
          style={[
            styles.field,
            landing ? styles.fieldLanding : styles.fieldConversation,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: focused ? theme.borderStrong : theme.border,
            },
          ]}>
          {landing ? null : plusButton}

          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={onChangeText}
            onKeyPress={handleKeyPress}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={landing ? 'How can I help you today?' : 'Write a message...'}
            placeholderTextColor={theme.textSecondary}
            selectionColor={theme.accent}
            multiline
            style={[
              styles.input,
              landing ? styles.inputLanding : styles.inputConversation,
              WEB_INPUT_STYLE,
              { color: theme.text },
            ]}
            accessibilityLabel="Message input"
          />

          {landing ? (
            <View style={styles.controls}>
              <View style={styles.controlsLeft}>
                {plusButton}

                <View
                  style={[
                    styles.modes,
                    { backgroundColor: theme.surfaceSunken, borderColor: theme.border },
                  ]}>
                  {(['chat', 'cowork'] as const).map((option) => {
                    const active = mode === option;
                    return (
                      <Pressable
                        key={option}
                        onPress={() => setMode(option)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        style={[
                          styles.mode,
                          active ? { backgroundColor: theme.backgroundSelected } : null,
                        ]}>
                        <Text
                          style={[
                            styles.modeLabel,
                            { color: active ? theme.text : theme.textSecondary },
                          ]}>
                          {option === 'chat' ? 'Chat' : 'Cowork'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.controlsRight}>
                {showInlineModel ? (
                  <Text style={[styles.model, { color: theme.textSecondary }]}>{MODEL_LABEL}</Text>
                ) : null}
                {trailingControls}
              </View>
            </View>
          ) : (
            <View style={styles.controlsInlineRight}>{trailingControls}</View>
          )}
        </View>

        {landing ? null : (
          <View style={styles.footer}>
            <Text style={[styles.disclaimer, { color: theme.textTertiary }]}>
              {AGENT_DISPLAY_NAME} is AI and can make mistakes. Please double-check responses.
            </Text>
            {showFooterModel ? (
              <Text style={[styles.model, { color: theme.textTertiary }]}>{MODEL_LABEL}</Text>
            ) : null}
          </View>
        )}
      </View>
    </View>
  );
}

function ControlButton({
  icon,
  label,
  size = 20,
  compact,
  onPress,
}: {
  icon: IconName;
  label: string;
  size?: number;
  compact?: boolean;
  onPress?: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.controlButton,
        compact ? styles.controlButtonCompact : null,
        pressed ? { backgroundColor: theme.backgroundSelected } : null,
      ]}>
      <Icon name={icon} size={size} color={theme.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  wrapperLanding: {
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  column: {
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.two,
  },
  field: {
    borderWidth: 1,
    borderRadius: 22,
  },
  fieldLanding: {
    minHeight: 132,
    justifyContent: 'space-between',
    paddingTop: Spacing.one + 2,
    paddingBottom: Spacing.one + 2,
    paddingHorizontal: Spacing.two,
  },
  fieldConversation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.one + 2,
  },
  input: {
    minHeight: 24,
    maxHeight: 160,
    fontSize: 16,
    lineHeight: 24,
    textAlignVertical: 'top',
  },
  inputLanding: {
    minHeight: 64,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    paddingHorizontal: Spacing.two,
  },
  inputConversation: {
    flex: 1,
    paddingVertical: Spacing.two + 2,
    paddingHorizontal: Spacing.two,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    paddingHorizontal: Spacing.one,
  },
  controlsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    flexShrink: 1,
  },
  controlsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  controlsInlineRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingRight: Spacing.one,
  },
  controlButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlButtonCompact: {
    width: 20,
    marginLeft: -4,
  },
  voiceGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modes: {
    flexDirection: 'row',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.pill,
    padding: 2,
    marginLeft: Spacing.one,
  },
  mode: {
    borderRadius: Radius.pill,
    paddingVertical: 5,
    paddingHorizontal: Spacing.two + 4,
  },
  modeLabel: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: -0.1,
  },
  sendButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.one,
  },
  model: {
    fontSize: 12.5,
    fontWeight: '500',
    letterSpacing: -0.1,
    marginRight: Spacing.one,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingHorizontal: Spacing.two,
    paddingBottom: Spacing.one,
  },
  disclaimer: {
    flexShrink: 1,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: -0.05,
  },
});
