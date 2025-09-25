import { Badge, Group } from '@mantine/core';

interface ArtworkArtisticMovementProps {
  readonly movements: string;
}

export function ArtworkArtisticMovement({ movements }: ArtworkArtisticMovementProps) {
  return (
    <Group gap={4}>
      {movements.split(';').map((movement: string) => (
        <Badge
          key={movement}
          variant="filled"
          color="blue"
          size="sm"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            color: 'rgba(0, 0, 0, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            backdropFilter: 'blur(4px)',
            fontWeight: 500,
          }}
        >
          {movement}
        </Badge>
      ))}
    </Group>
  );
}
