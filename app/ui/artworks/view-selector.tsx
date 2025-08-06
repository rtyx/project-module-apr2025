import {ActionIcon, rem, Tooltip} from '@mantine/core';
import {IconLayoutGrid, IconListDetails} from "@tabler/icons-react";

export function ViewSelector({value, onChange}) {
  return (
    <ActionIcon.Group>
      <Tooltip label="Liste">
        <ActionIcon variant={value === 'table' ? 'filled' : 'default'} size="lg" aria-label="list"
                    onClick={() => onChange('table')}>
          <IconListDetails style={{width: rem(20)}} stroke={1.5}/>
        </ActionIcon>
      </Tooltip>

      <Tooltip label="Raster">
        <ActionIcon variant={value === 'grid' ? 'filled' : 'default'} size="lg" aria-label="grid"
                    onClick={() => onChange('grid')}>
          <IconLayoutGrid style={{width: rem(20)}} stroke={1.5}/>
        </ActionIcon>
      </Tooltip>
    </ActionIcon.Group>
  );
} 