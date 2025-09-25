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
        <Skeleton height={200} radius="md" />
      </Card.Section>

      <Stack gap="sm" mt="md">
        <Skeleton height={24} width="80%" radius="sm" />
        <Skeleton height={16} width="100%" radius="sm" />
        <Skeleton height={16} width="90%" radius="sm" />
        <Skeleton height={16} width="70%" radius="sm" />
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
          <Skeleton height={32} width={100} />
          <Skeleton height={40} width={300} />
          <Skeleton height={32} width={32} />
        </Group>

        <Grid>
          {/* Image skeleton */}
          <GridCol span={6}>
            <Stack gap="md">
              <Skeleton height={400} radius="md" />
              <Group>
                <Skeleton height={40} width={120} />
                <Skeleton height={40} width={120} />
              </Group>
            </Stack>
          </GridCol>

          {/* Details skeleton */}
          <GridCol span={6}>
            <Stack gap="md">
              <Skeleton height={24} width="80%" />
              <Skeleton height={20} width="60%" />
              <Skeleton height={20} width="70%" />
              <Skeleton height={20} width="50%" />
              <Skeleton height={20} width="90%" />
              <Skeleton height={20} width="40%" />
              <Skeleton height={20} width="75%" />
              <Skeleton height={20} width="65%" />

              {/* People section */}
              <Box mt="lg">
                <Skeleton height={20} width={150} mb="sm" />
                <Stack gap="xs">
                  <Skeleton height={16} width="100%" />
                  <Skeleton height={16} width="90%" />
                  <Skeleton height={16} width="80%" />
                </Stack>
              </Box>
            </Stack>
          </GridCol>
        </Grid>

        {/* Additional details skeleton */}
        <Stack gap="md">
          <Skeleton height={24} width={200} />
          <Skeleton height={16} width="100%" />
          <Skeleton height={16} width="90%" />
          <Skeleton height={16} width="85%" />
          <Skeleton height={16} width="95%" />
        </Stack>

        {/* Provenance section */}
        <Stack gap="md">
          <Skeleton height={24} width={180} />
          <Skeleton height={16} width="100%" />
          <Skeleton height={16} width="85%" />
          <Skeleton height={16} width="90%" />
        </Stack>

        {/* Chat section */}
        <Box>
          <Skeleton height={24} width={120} mb="md" />
          <Skeleton height={200} radius="md" />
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
              <Skeleton height={100} width={100} radius="md" />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width="80%" />
              <Skeleton height={16} width="60%" mt={4} />
            </TableTd>
            <TableTd>
              <Skeleton height={16} width="70%" />
              <Skeleton height={16} width="50%" mt={4} />
            </TableTd>
            <TableTd>
              <Skeleton height={16} width="40%" />
            </TableTd>
            <TableTd>
              <Skeleton height={16} width="60%" />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width={80} />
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
          <Skeleton height={heightVariations[heightIndex]} />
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
        <Skeleton key={index} height={200} radius="md" />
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
            <Skeleton height={20} width={100} />
          </TableTh>
          <TableTh>
            <Skeleton height={20} width={100} />
          </TableTh>
          <TableTh>
            <Skeleton height={20} width={100} />
          </TableTh>
          <TableTh>
            <Skeleton height={20} width={100} />
          </TableTh>
          <TableTh>
            <Skeleton height={20} width={100} />
          </TableTh>
          <TableTh>
            <Skeleton height={20} width={100} />
          </TableTh>
        </TableTr>
      </TableThead>
      <TableTbody>
        {Array.from({ length: 10 }).map((_, index) => (
          <TableTr key={index}>
            <TableTd>
              <Skeleton height={20} width={150} />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width={100} />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width={80} />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width={60} />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width={100} />
            </TableTd>
            <TableTd>
              <Skeleton height={20} width={120} />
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
      <Skeleton h={200} />
      <Skeleton h={30} mt={10} />
      <Skeleton h={15} mt={5} />
    </Box>
  );
}

export function PersonDetailSkeleton() {
  return (
    <Container>
      {/* Back Button Skeleton */}
      <Skeleton height={32} width={100} />
      <Space h={12} />

      {/* Person Header Skeleton */}
      <Group justify="space-between">
        <Skeleton height={24} width={60} />
      </Group>
      <Group>
        <Skeleton height={40} width={300} />
      </Group>

      <Space h={12} />
      <Divider />
      <Space h={12} />

      {/* Person Details Skeleton */}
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
