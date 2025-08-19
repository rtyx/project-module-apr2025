import { useMantineColorScheme } from '@mantine/core';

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
