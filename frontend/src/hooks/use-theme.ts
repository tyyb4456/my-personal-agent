import { Colors } from '@/constants/theme';

/**
 * The chat surface is intentionally dark: a warm, grayish near-black that
 * matches the reference interface and stays readable in any lighting.
 */
export function useTheme() {
  return Colors.dark;
}
