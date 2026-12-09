import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import { View } from 'react-native';

type IconProps = {
  size?: number;
  color: string;
};

type SymbolSet = {
  ios: SFSymbol;
  android: AndroidSymbol;
  web: AndroidSymbol;
};

const SYMBOLS = {
  panel: { ios: 'sidebar.left', android: 'view_sidebar', web: 'view_sidebar' },
  bell: { ios: 'bell', android: 'notifications', web: 'notifications' },
  more: { ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' },
  share: { ios: 'square.and.arrow.up', android: 'share', web: 'share' },
  mic: { ios: 'mic', android: 'mic', web: 'mic' },
  audio: { ios: 'waveform', android: 'graphic_eq', web: 'graphic_eq' },
  plus: { ios: 'plus', android: 'add', web: 'add' },
  chevronDown: { ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' },
  arrowUp: { ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' },
  stop: { ios: 'stop.fill', android: 'stop', web: 'stop' },
  copy: { ios: 'doc.on.doc', android: 'content_copy', web: 'content_copy' },
  volume: { ios: 'speaker.wave.2', android: 'volume_up', web: 'volume_up' },
  thumbUp: { ios: 'hand.thumbsup', android: 'thumb_up', web: 'thumb_up' },
  thumbDown: { ios: 'hand.thumbsdown', android: 'thumb_down', web: 'thumb_down' },
  retry: { ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
} satisfies Record<string, SymbolSet>;

export type IconName = keyof typeof SYMBOLS;

export function Icon({ name, size = 20, color }: IconProps & { name: IconName }) {
  return <SymbolView name={SYMBOLS[name]} size={size} tintColor={color} />;
}

/** A six-line spark used as the assistant's mark. */
export function SparkMark({ size = 16, color }: IconProps) {
  const thickness = Math.max(2, Math.round(size * 0.11));

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {[0, 30, 60, 90, 120, 150].map((angle, index) => (
        <View
          key={angle}
          style={{
            position: 'absolute',
            width: thickness,
            height: Math.round(size * (index % 2 === 0 ? 0.98 : 0.68)),
            borderRadius: thickness,
            backgroundColor: color,
            transform: [{ rotate: `${angle}deg` }],
          }}
        />
      ))}
    </View>
  );
}
