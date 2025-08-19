import {
  Box,
  Container,
  Title,
  Text,
  Button,
  Stack,
  Center,
} from '@mantine/core';
import Link from 'next/link';

export default function NotFound() {
  return (
    <Container size="md" py="xl">
      <Center h={400}>
        <Stack align="center" gap="lg">
          <Title order={1} size="h2" ta="center">
            Person Not Found
          </Title>
          <Text size="lg" c="dimmed" ta="center" maw={400}>
            The person you're looking for doesn't exist or has been removed.
          </Text>
          <Button component={Link} href="/persons" variant="filled">
            Back to Persons
          </Button>
        </Stack>
      </Center>
    </Container>
  );
}
