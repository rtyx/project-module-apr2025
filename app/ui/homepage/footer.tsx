'use client';

import {
  Anchor,
  Box,
  Container,
  Divider,
  Group,
  Image,
  SimpleGrid,
  Stack,
  Text,
} from '@mantine/core';
import Link from 'next/link';
import classes from './footer.module.css';

export function Footer() {
  return (
    <footer className={classes.footer} data-testid="footer">
      <Container size="lg">
        <Stack gap="xl" py="xl">
          {/* Main footer content */}
          <SimpleGrid cols={{ base: 1, sm: 2, md: 2, lg: 4 }} spacing="xl">
            {/* Address */}
            <Stack gap="sm">
              <Text fw={600} size="md">
                Kunsthaus Zürich
              </Text>
              <Text size="sm" c="dimmed">
                Heimplatz
                <br />
                8001 Zürich
              </Text>
            </Stack>

            {/* Links */}
            <Stack gap="sm">
              <Text fw={600} size="md">
                Links
              </Text>
              <Stack gap="xs">
                <Anchor
                  href="https://kunsthaus.ch"
                  c="dimmed"
                  size="sm"
                  className={classes.footerLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  kunsthaus.ch
                </Anchor>
                <Anchor
                  component={Link}
                  href="/impressum"
                  c="dimmed"
                  size="sm"
                  className={classes.footerLink}
                >
                  Impressum
                </Anchor>
                <Anchor
                  component={Link}
                  href="/datenschutz"
                  c="dimmed"
                  size="sm"
                  className={classes.footerLink}
                >
                  Datenschutz
                </Anchor>
              </Stack>
            </Stack>

            {/* UBS Partner */}
            <Stack gap="sm">
              <Box className={classes.partnerLogo}>
                <Anchor
                  href="https://www.ubs.com/ch/de.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={classes.partnerLink}
                >
                  <Image
                    src="/ubs-logo.svg"
                    alt="UBS Logo"
                    h={40}
                    w="auto"
                    className={classes.logoImage}
                  />
                </Anchor>
              </Box>
              <Text size="xs" c="dimmed">
                Partnerin Kunsthaus Zürich
              </Text>
            </Stack>

            {/* Swiss Re Partner */}
            <Stack gap="sm">
              <Box className={classes.partnerLogo}>
                <Anchor
                  href="https://www.swissre.com/about-us/cultural-engagements.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={classes.partnerLink}
                >
                  <Image
                    src="/swiss_re_logo.png"
                    alt="Swiss Re Logo"
                    h={40}
                    w="auto"
                    className={classes.logoImage}
                  />
                </Anchor>
              </Box>
              <Text size="xs" c="dimmed">
                Partnerin für zeitgenössische Kunst
              </Text>
            </Stack>
          </SimpleGrid>

          <Divider className={classes.footerDivider} />

          {/* Copyright */}
          <Group justify="space-between" wrap="wrap">
            <Text size="xs" c="dimmed">
              © {new Date().getFullYear()} Kunsthaus Zürich
            </Text>
          </Group>
        </Stack>
      </Container>
    </footer>
  );
}
