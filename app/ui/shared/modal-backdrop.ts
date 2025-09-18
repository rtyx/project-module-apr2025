import { useMantineColorScheme } from '@mantine/core';

/**
 * Custom hook for theme-aware modal backdrop styling
 *
 * Provides backdrop overlay styles that adapt to the current color scheme (light/dark mode).
 * Returns properly contrasted backdrop colors for optimal modal visibility and accessibility.
 *
 * @returns Object with overlay styles for modal components
 *
 * @example
 * ```tsx
 * const backdropStyles = useModalBackdrop();
 *
 * <Modal
 *   overlayProps={backdropStyles.overlay}
 *   // other props
 * >
 *   Modal content
 * </Modal>
 * ```
 */
export function useModalBackdrop() {
  const { colorScheme } = useMantineColorScheme();

  return {
    overlay: {
      backgroundColor:
        colorScheme === 'dark'
          ? 'rgba(0, 0, 0, 0.85)'
          : 'rgba(255, 255, 255, 0.85)',
    },
  };
}
