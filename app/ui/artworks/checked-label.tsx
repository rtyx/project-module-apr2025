import { Badge } from '@mantine/core';
import { IconCheck, IconX } from '@tabler/icons-react';

interface CheckedLabelProps {
  checked: boolean;
}

export function CheckedLabel({ checked }: CheckedLabelProps) {
  return (
    <Badge 
      variant={checked ? 'filled' : 'outline'} 
      color={checked ? 'green' : 'red'}
      leftSection={checked ? <IconCheck size={12} /> : <IconX size={12} />}
    >
      {checked ? 'Geprüft' : 'Nicht geprüft'}
    </Badge>
  );
} 