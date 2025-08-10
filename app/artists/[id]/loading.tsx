import { Box, Container, Skeleton, Stack, Divider, Grid, GridCol, ActionIcon, Space, Group } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';

export default function Loading() {
  return (
    <Container>
      {/* Back Button Skeleton */}
      <ActionIcon variant="default" disabled>
        <IconArrowLeft />
      </ActionIcon>
      <Space h={12} />
      
      {/* Artist Header Skeleton */}
      <Group justify="space-between">
        <Skeleton height={24} width={60} />
      </Group>
      <Group>
        <Skeleton height={40} width={300} />
      </Group>
      
      <Space h={12} />
      <Divider />
      <Space h={12} />
      
      {/* Artist Details Skeleton */}
      {Array.from({ length: 10 }).map((_, index) => (
        <Box key={index} mb={12}>
          <Skeleton height={16} width={120} mb={4} />
          <Skeleton height={20} width={200} />
        </Box>
      ))}
      
      <Space h={24} />
      <Divider />
      <Space h={24} />
      
      {/* Artworks Section Skeleton */}
      <Box>
        <Skeleton height={32} width={150} mb="lg" />
        
        <Grid gutter="md">
          {Array.from({ length: 8 }).map((_, index) => (
            <GridCol key={index} span={{ base: 12, sm: 6, md: 4, lg: 3 }}>
              <Box>
                <Skeleton height={200} radius="md" mb="xs" />
                <Skeleton height={16} width="80%" mb={4} />
                <Skeleton height={14} width="60%" />
              </Box>
            </GridCol>
          ))}
        </Grid>
      </Box>
    </Container>
  );
}
