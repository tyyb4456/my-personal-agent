import { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from './icons';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ChatHeaderProps = {
  variant: 'landing' | 'conversation';
  title?: string;
  onNewChat: () => void;
  onShare?: () => void;
};

export function ChatHeader({ variant, title, onNewChat, onShare }: ChatHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [planVisible, setPlanVisible] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const landing = variant === 'landing';
  const showPlan = !landing && planVisible && width >= 760;

  return (
    <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
      <View style={styles.side}>
        <HeaderButton icon="panel" label="Start a new chat" onPress={onNewChat} />

        {landing ? null : (
          <>
            <Text numberOfLines={1} style={[styles.title, { color: theme.text }]}>
              {title}
            </Text>
            <HeaderButton icon="more" label="More options" onPress={() => setMenuOpen(true)} />
          </>
        )}
      </View>

      {showPlan ? (
        <View
          style={[
            styles.plan,
            { backgroundColor: theme.surfaceSunken, borderColor: theme.border },
          ]}>
          <Text style={[styles.planText, { color: theme.textSecondary }]}>Free plan</Text>
          <Text style={[styles.planText, { color: theme.textTertiary }]}>·</Text>
          <Text style={[styles.planText, styles.planUpgrade, { color: theme.accent }]}>
            Upgrade
          </Text>
          <Pressable
            onPress={() => setPlanVisible(false)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Dismiss plan notice"
            style={styles.planClose}>
            <Icon name="close" size={12} color={theme.textTertiary} />
          </Pressable>
        </View>
      ) : null}

      <View style={[styles.side, styles.sideRight]}>
        {landing ? (
          <HeaderButton icon="bell" label="Notifications" />
        ) : (
          <HeaderButton icon="share" label="Share conversation" onPress={onShare} />
        )}
      </View>

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)} />
        <View
          style={[
            styles.menu,
            {
              backgroundColor: theme.surfaceRaised,
              borderColor: theme.border,
              shadowColor: theme.shadow,
              top: Math.max(insets.top, 10) + 52,
            },
          ]}>
          <MenuItem
            label="New chat"
            onPress={() => {
              setMenuOpen(false);
              onNewChat();
            }}
          />
          {onShare ? (
            <MenuItem
              label="Share conversation"
              onPress={() => {
                setMenuOpen(false);
                onShare();
              }}
            />
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

function HeaderButton({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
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
        styles.iconButton,
        pressed ? { backgroundColor: theme.backgroundElement } : null,
      ]}>
      <Icon name={icon} size={20} color={theme.textSecondary} />
    </Pressable>
  );
}

function MenuItem({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.menuItem,
        pressed ? { backgroundColor: theme.backgroundElement } : null,
      ]}>
      <Text style={[styles.menuLabel, { color: theme.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingBottom: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  side: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  sideRight: {
    justifyContent: 'flex-end',
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flexShrink: 1,
    maxWidth: 260,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.1,
    paddingHorizontal: Spacing.one,
  },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.pill,
    paddingVertical: 5,
    paddingLeft: Spacing.three,
    paddingRight: Spacing.two,
  },
  planText: {
    fontSize: 12.5,
    fontWeight: '500',
    letterSpacing: -0.1,
  },
  planUpgrade: {
    fontWeight: '600',
  },
  planClose: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  menu: {
    position: 'absolute',
    left: Spacing.three,
    minWidth: 208,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.md,
    padding: Spacing.one + 2,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 10,
  },
  menuItem: {
    borderRadius: Radius.sm,
    paddingVertical: Spacing.two + 2,
    paddingHorizontal: Spacing.two + 2,
  },
  menuLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
});
