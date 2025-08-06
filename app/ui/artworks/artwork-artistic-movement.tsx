import { Badge, Group } from '@mantine/core';

interface ArtworkArtisticMovementProps {
  movements: string;
}

export function ArtworkArtisticMovement({ movements }: ArtworkArtisticMovementProps) {
  return (
    <Group gap={4}>
      {movements.split(';').map((movement: string) => (
        <Badge key={movement} variant="light" color="gray">
          {movement}
        </Badge>
      ))}
    </Group>
  );
} 