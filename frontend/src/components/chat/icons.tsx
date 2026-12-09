import { View } from 'react-native';

type IconProps = {
  size?: number;
  color: string;
};

/**
 * Small, hand-drawn icon set for the chat surface. Everything is built from
 * plain views so it stays crisp, dependency-free, and identical on every
 * platform (no glyph or emoji stand-ins).
 */

/** A six-ray spark used as the assistant's mark. */
export function SparkMark({ size = 16, color }: IconProps) {
  const thickness = Math.max(2, Math.round(size * 0.16));
  const length = Math.round(size * 0.92);

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {[0, 60, 120].map((angle) => (
        <View
          key={angle}
          style={{
            position: 'absolute',
            width: thickness,
            height: length,
            borderRadius: thickness,
            backgroundColor: color,
            transform: [{ rotate: `${angle}deg` }],
          }}
        />
      ))}
    </View>
  );
}

/** Up arrow used for the send action. */
export function ArrowUpIcon({ size = 18, color }: IconProps) {
  const stroke = Math.max(2, Math.round(size * 0.13));
  const corner = Math.round(size * 0.5);

  return (
    <View style={{ width: size, height: size }}>
      <View
        style={{
          position: 'absolute',
          left: (size - corner) / 2,
          top: (size - corner) / 2,
          width: corner,
          height: corner,
          borderTopWidth: stroke,
          borderLeftWidth: stroke,
          borderColor: color,
          borderTopLeftRadius: stroke,
          transform: [{ rotate: '45deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: (size - stroke) / 2,
          top: Math.round(size * 0.46),
          width: stroke,
          height: Math.round(size * 0.42),
          borderRadius: stroke,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

/** Square used for the stop action. */
export function StopIcon({ size = 18, color }: IconProps) {
  const side = Math.round(size * 0.4);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: side,
          height: side,
          borderRadius: Math.max(2, Math.round(side * 0.28)),
          backgroundColor: color,
        }}
      />
    </View>
  );
}

/** Plus used for starting a new chat. */
export function PlusIcon({ size = 16, color }: IconProps) {
  const stroke = Math.max(2, Math.round(size * 0.13));
  const length = Math.round(size * 0.66);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          width: length,
          height: stroke,
          borderRadius: stroke,
          backgroundColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: stroke,
          height: length,
          borderRadius: stroke,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

/** Right chevron used to hint that a card is actionable. */
export function ChevronRightIcon({ size = 16, color }: IconProps) {
  const stroke = Math.max(2, Math.round(size * 0.14));
  const corner = Math.round(size * 0.54);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: corner,
          height: corner,
          borderTopWidth: stroke,
          borderLeftWidth: stroke,
          borderColor: color,
          borderTopLeftRadius: stroke,
          transform: [{ rotate: '135deg' }],
        }}
      />
    </View>
  );
}

/** Down chevron used for the jump-to-latest control. */
export function ChevronDownIcon({ size = 16, color }: IconProps) {
  const stroke = Math.max(2, Math.round(size * 0.14));
  const corner = Math.round(size * 0.56);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: corner,
          height: corner,
          borderTopWidth: stroke,
          borderLeftWidth: stroke,
          borderColor: color,
          borderTopLeftRadius: stroke,
          transform: [{ rotate: '225deg' }],
        }}
      />
    </View>
  );
}
