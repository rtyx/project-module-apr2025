import {
  Box,
  Card,
  Container,
  Divider,
  Grid,
  GridCol,
  Group,
  SimpleGrid,
  Skeleton,
  Space,
  Stack,
  Table,
  TableTbody,
  TableTd,
  TableTh,
  TableThead,
  TableTr,
} from '@mantine/core';
import styles from './artworks/artwork-masonry.module.css';
import classes from './homepage/themes-grid.module.css';

// Loading animation
const _shimmer =
  'before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent';

export function ThemeCardSkeleton() {
  return (
    <Card padding="lg" radius="md" withBorder className={classes.themeCard}>
      <Card.Section>
        <Skeleton height={200} radius="md" className={_shimmer} />
      </Card.Section>

      <Stack gap="sm" mt="md">
        <Skeleton height={24} width="80%" radius="sm" className={_shimmer} />
        <Skeleton height={16} width="100%" radius="sm" className={_shimmer} />
        <Skeleton height={16} width="90%" radius="sm" className={_shimmer} />
        <Skeleton height={16} width="70%" radius="sm" className={_shimmer} />
      </Stack>
    </Card>
  );
}

export function ArtworkDetailSkeleton() {
  return (
    <Container size="lg">
      <Stack gap="xl">
        {/* Header with back button and title */}
        <Group justify="space-between" align="center">
          <Skeleton height={32} width={100} className={_shimmer} />
          <Skeleton height={40} width={300} className={_shimmer} />
          <Skeleton height={32} width={32} className={_shimmer} />
        </Group>

        <Grid>
          {/* Image skeleton */}
          <GridCol span={6}>
            <Stack gap="md">
              <Skeleton height={400} radius="md" className={_shimmer} />
              <Group>
                <Skeleton height={40} width={120} className={_shimmer} />
                <Skeleton height={40} width={120} className={_shimmer} />
              </Group>
            </Stack>
          </GridCol>

          {/* Details skeleton */}
          <GridCol span={6}>
            <Stack gap="md">
              <Skeleton height={24} width="80%" className={_shimmer} />
              <Skeleton height={20} width="60%" className={_shimmer} />
              <Skeleton height={20} width="70%" className={_shimmer} />
              <Skeleton height={20} width="50%" className={_shimmer} />
              <Skeleton height={20} width="90%" className={_shimmer} />
              <Skeleton height={20} width="40%" className={_shimmer} />
              <Skeleton height={20} width="75%" className={_shimmer} />
              <Skeleton height={20} width="65%" className={_shimmer} />

              {/* People section */}
              <Box mt="lg">
                <Skeleton height={20} width={150} mb="sm" className={_shimmer} />
                <Stack gap="xs">
                  <Skeleton height={16} width="100%" className={_shimmer} />
                  <Skeleton height={16} width="90%" className={_shimmer} />
                  <Skeleton height={16} width="80%" className={_shimmer} />
                </Stack>
              </Box>
            </Stack>
          </GridCol>
        </Grid>

        {/* Additional details skeleton */}
        <Stack gap="md">
          <Skeleton height={24} width={200} className={_shimmer} />
          <Skeleton height={16} width="100%" className={_shimmer} />
          <Skeleton height={16} width="90%" className={_shimmer} />
          <Skeleton height={16} width="85%" className={_shimmer} />
          <Skeleton height={16} width="95%" className={_shimmer} />
        </Stack>

        {/* Provenance section */}
        <Stack gap="md">
          <Skeleton height={24} width={180} className={_shimmer} />
          <Skeleton height={16} width="100%" className={_shimmer} />
          <Skeleton height={16} width="85%" className={_shimmer} />
          <Skeleton height={16} width="90%" className={_shimmer} />
        </Stack>

        {/* Chat section */}
        <Box>
          <Skeleton height={24} width={120} mb="md" className={_shimmer} />
          <Skeleton height={200} radius="md" className={_shimmer} />
        </Box>
      </Stack>
    </Container>
  );
}

export const ArtworkTableSkeleton = () => {
  return (
    <Table>
      <TableThead>
        <TableTr>
          <TableTh></TableTh>
          <TableTh>Titel</TableTh>
          <TableTh>Personen</TableTh>
          <TableTh>Datierung</TableTh>
          <TableTh>Medium</TableTh>
          <TableTh>Inventarnummer</TableTh>
        </TableTr>
      </TableThead>
      <TableTbody>
        {Array.from({ length: 6 }).map((_, index) => (
          <TableTr key={index}>
            <TableTd>
              <Skeleton height={100} width={100} radius="md" className={_shimmer} />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width="80%" className={_shimmer} />
              <Skeleton height={16} width="60%" mt={4} className={_shimmer} />
            </TableTd>
            <TableTd>
              <Skeleton height={16} width="70%" className={_shimmer} />
              <Skeleton height={16} width="50%" mt={4} className={_shimmer} />
            </TableTd>
            <TableTd>
              <Skeleton height={16} width="40%" className={_shimmer} />
            </TableTd>
            <TableTd>
              <Skeleton height={16} width="60%" className={_shimmer} />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width={80} className={_shimmer} />
            </TableTd>
          </TableTr>
        ))}
      </TableTbody>
    </Table>
  );
};

export function ArtworkMasonrySkeleton() {
  // Predefined realistic height variations that mimic actual artwork cards
  // These heights include dramatic variations from portrait artworks and varying text content
  const heightVariations = [
    180, 450, 160, 420, 240, 190, 170, 480, 250, 185, 400, 195, 175, 520, 235, 160, 380, 200, 460,
    220,
  ];

  const generateSkeletonCards = (count: number, startIndex: number) => {
    return Array.from({ length: count }).map((_, index) => {
      const heightIndex = (startIndex + index) % heightVariations.length;
      return (
        <Box key={index} className={styles.item}>
          <Skeleton height={heightVariations[heightIndex]} className={_shimmer} />
        </Box>
      );
    });
  };

  // Generate different numbers of cards for each column with varied heights
  const column1Cards = generateSkeletonCards(4, 0);
  const column2Cards = generateSkeletonCards(5, 4);
  const column3Cards = generateSkeletonCards(4, 9);

  return (
    <Box className={styles.masonry}>
      <Box className={styles.column}>{column1Cards}</Box>
      <Box className={styles.column}>{column2Cards}</Box>
      <Box className={styles.column}>{column3Cards}</Box>
    </Box>
  );
}

export function PersonsMasonrySkeleton() {
  return (
    <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="md">
      {Array.from({ length: 12 }).map((_, index) => (
        <Skeleton key={index} height={200} radius="md" className={_shimmer} />
      ))}
    </SimpleGrid>
  );
}

export function PersonsTableSkeleton() {
  return (
    <Table>
      <TableThead>
        <TableTr>
          <TableTh>
            <Skeleton height={20} width={100} className={_shimmer} />
          </TableTh>
          <TableTh>
            <Skeleton height={20} width={100} className={_shimmer} />
          </TableTh>
          <TableTh>
            <Skeleton height={20} width={100} className={_shimmer} />
          </TableTh>
          <TableTh>
            <Skeleton height={20} width={100} className={_shimmer} />
          </TableTh>
          <TableTh>
            <Skeleton height={20} width={100} className={_shimmer} />
          </TableTh>
          <TableTh>
            <Skeleton height={20} width={100} className={_shimmer} />
          </TableTh>
        </TableTr>
      </TableThead>
      <TableTbody>
        {Array.from({ length: 10 }).map((_, index) => (
          <TableTr key={index}>
            <TableTd>
              <Skeleton height={20} width={150} className={_shimmer} />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width={100} className={_shimmer} />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width={80} className={_shimmer} />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width={60} className={_shimmer} />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width={100} className={_shimmer} />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width={120} className={_shimmer} />
            </TableTd>
          </TableTr>
        ))}
      </TableTbody>
    </Table>
  );
}

export function ArtworkCardSkeleton() {
  return (
    <Box h={289}>
      <Skeleton h={200} className={_shimmer} />
      <Skeleton h={30} mt={10} className={_shimmer} />
      <Skeleton h={15} mt={5} className={_shimmer} />
    </Box>
  );
}

export function PersonDetailSkeleton() {
  return (
    <Container>
      {/* Back Button Skeleton */}
      <Skeleton height={32} width={100} className={_shimmer} />
      <Space h={12} />

      {/* Person Header Skeleton */}
      <Group justify="space-between">
        <Skeleton height={24} width={60} className={_shimmer} />
      </Group>
      <Group>
        <Skeleton height={40} width={300} className={_shimmer} />
      </Group>

      <Space h={12} />
      <Divider />
      <Space h={12} />

      {/* Person Details Skeleton */}
      {Array.from({ length: 10 }).map((_, index) => (
        <Box key={index} mb={12}>
          <Skeleton height={16} width={120} mb={4} className={_shimmer} />
          <Skeleton height={20} width={200} className={_shimmer} />
        </Box>
      ))}

      <Space h={24} />
      <Divider />
      <Space h={24} />

      {/* Artworks Section Skeleton */}
      <Box>
        <Skeleton height={32} width={150} mb="lg" className={_shimmer} />

        <Grid gutter="md">
          {Array.from({ length: 8 }).map((_, index) => (
            <GridCol key={index} span={{ base: 12, sm: 6, md: 4, lg: 3 }}>
              <Box>
                <Skeleton height={200} radius="md" mb="xs" className={_shimmer} />
                <Skeleton height={16} width="80%" mb={4} className={_shimmer} />
                <Skeleton height={14} width="60%" className={_shimmer} />
              </Box>
            </GridCol>
          ))}
        </Grid>
      </Box>
    </Container>
  );
}
