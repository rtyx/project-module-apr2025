import { Button, MantineSize, Tooltip } from '@mantine/core';
import { IconLayoutGrid, IconListDetails } from '@tabler/icons-react';
import { useMantineColorScheme } from '@mantine/core';

interface ViewSelectorProps {
  value: 'grid' | 'table';
  onChange: (value: 'grid' | 'table') => void;
  size?: MantineSize;
  className?: string;
}

export function ViewSelector({
  value,
  onChange,
  size = 'md',
  className,
}: ViewSelectorProps) {
  const { colorScheme } = useMantineColorScheme();

  // Show the icon for the opposite view (what will be selected when clicked)
  const oppositeValue = value === 'grid' ? 'table' : 'grid';
  const tooltipLabel = value === 'grid' ? 'Liste' : 'Masonry';

  return (
    <Tooltip label={tooltipLabel}>
      <Button
        variant="subtle"
        onClick={() => onChange(oppositeValue)}
        size={size}
        radius="xl"
        p={0}
        w={40}
        h={40}
        style={{ minWidth: 'unset' }}
        className={className}
        styles={theme => ({
          root: {
            backgroundColor: colorScheme === 'dark' ? theme.black : theme.white,
            color: colorScheme === 'dark' ? theme.white : theme.black,
            '&:hover': {
              backgroundColor:
                colorScheme === 'dark'
                  ? theme.colors.gray[8]
                  : theme.colors.gray[1],
            },
          },
        })}
      >
        {value === 'grid' ? (
          <IconListDetails size={18} />
        ) : (
          <IconLayoutGrid size={18} />
        )}
      </Button>
    </Tooltip>
  );
}
