'use client';

import { 
  Box, 
  Title, 
  Text, 
  Group, 
  Badge, 
  Card, 
  Stack,
  Center,
  Button,
  useMantineColorScheme
} from '@mantine/core';
import { useCategories } from '@/app/lib/hooks/use-cached-data';
import { IconPalette } from '@tabler/icons-react';
import Link from 'next/link';

export default function CategoriesPage() {
  const { data: categoriesData, isLoading, error, refetch } = useCategories();
  const { colorScheme } = useMantineColorScheme();
  const isLight = colorScheme === 'light';

  if (isLoading) {
    return (
      <Box>
        <Title order={1} mb="xl">Kategorien</Title>
        <Text c="dimmed">Lade Kategorien...</Text>
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Title order={1} mb="xl">Kategorien</Title>
        <Center h={300}>
          <Stack align="center" gap="md">
            <Text c="red" ta="center">
              Fehler beim Laden der Kategorien
            </Text>
            <Button onClick={() => refetch()}>
              Erneut versuchen
            </Button>
          </Stack>
        </Center>
      </Box>
    );
  }

  const categories = categoriesData?.data || [];

  if (categories.length === 0) {
    return (
      <Box>
        <Title order={1} mb="xl">Kategorien</Title>
        <Center h={300}>
          <Stack align="center" gap="md">
            <Text c="dimmed" ta="center">
              Keine Kategorien gefunden
            </Text>
            <Button onClick={() => refetch()}>
              Erneut versuchen
            </Button>
          </Stack>
        </Center>
      </Box>
    );
  }

  return (
    <Box>
      <Title order={1} mb="xl">Kategorien</Title>
      <Text c="dimmed" mb="xl">
        {categories.length} Kategorien in der Sammlung
      </Text>
      
      <Stack gap="md">
        {categories.map((category: any) => (
          <Card 
            key={category.id} 
            padding="lg" 
            radius="md"
            style={{
              background: isLight 
                ? 'rgba(255, 255, 255, 0.6)' 
                : 'rgba(26, 27, 30, 0.6)',
              backdropFilter: 'blur(8px) saturate(120%)',
              WebkitBackdropFilter: 'blur(8px) saturate(120%)',
              border: '1px solid',
              borderColor: isLight 
                ? 'rgba(0, 0, 0, 0.1)' 
                : 'rgba(255, 255, 255, 0.1)',
            }}
          >
            <Group justify="space-between" align="center">
              <Group gap="md">
                <IconPalette size={20} />
                <Box>
                  <Text fw={500} size="lg">
                    {category.name}
                  </Text>
                  <Text c="dimmed" size="sm">
                    Objekttyp
                  </Text>
                </Box>
              </Group>
              
              <Group gap="xs">
                <Badge 
                  variant="light" 
                  size="lg"
                  style={{
                    background: isLight 
                      ? 'rgba(0, 0, 0, 0.05)' 
                      : 'rgba(255, 255, 255, 0.05)',
                  }}
                >
                  {category.count} Werke
                </Badge>
                
                <Button
                  component={Link}
                  href={`/artworks?categories=${encodeURIComponent(category.name)}`}
                  variant="subtle"
                  size="sm"
                  radius="xl"
                >
                  Anzeigen
                </Button>
              </Group>
            </Group>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
