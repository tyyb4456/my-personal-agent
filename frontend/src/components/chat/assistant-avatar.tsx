import { StyleSheet, View } from 'react-native';

import { SparkMark } from './icons';

import { useTheme } from '@/hooks/use-theme';

export const AVATAR_SIZE = 30;
export const AVATAR_GAP = 12;

type AssistantAvatarProps = {
  size?: number;
  variant?: 'soft' | 'solid';
};

/** The assistant's identity mark, shared by messages and activity states. */
export function AssistantAvatar({ size = AVATAR_SIZE, variant = 'soft' }: AssistantAvatarProps) {
  const theme = useTheme();
  const solid = variant === 'solid';

  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.34),
          backgroundColor: solid ? theme.accent : theme.accentSoft,
        },
      ]}>
      <SparkMark
        size={Math.round(size * 0.52)}
        color={solid ? theme.accentText : theme.accent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
