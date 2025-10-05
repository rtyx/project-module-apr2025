'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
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
  const { t } = useTranslations();

  return (
    <footer className={classes.footer} data-testid="footer">
      <Container size="lg">
        <Stack gap="xl" py="xl">
          {/* Main footer content */}
          <SimpleGrid cols={{ base: 1, sm: 2, md: 2, lg: 4 }} spacing="xl">
            {/* Address */}
            <Stack gap="sm">
              <Text fw={600} size="md">
                {t('footer.address.title')}
              </Text>
              <Text size="sm" c="dimmed">
                {t('footer.address.street')}
                <br />
                {t('footer.address.city')}
              </Text>
            </Stack>

            {/* Links */}
            <Stack gap="sm">
              <Text fw={600} size="md">
                {t('footer.links.title')}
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
                  {t('footer.links.website')}
                </Anchor>
                <Anchor
                  component={Link}
                  href="/impressum"
                  c="dimmed"
                  size="sm"
                  className={classes.footerLink}
                >
                  {t('footer.links.imprint')}
                </Anchor>
                <Anchor
                  component={Link}
                  href="/datenschutz"
                  c="dimmed"
                  size="sm"
                  className={classes.footerLink}
                >
                  {t('footer.links.privacy')}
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
                {t('footer.partners.ubs.title')}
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
                {t('footer.partners.swissRe.title')}
              </Text>
            </Stack>
          </SimpleGrid>

          <Divider className={classes.footerDivider} />

          {/* Copyright */}
          <Group justify="space-between" wrap="wrap">
            <Text size="xs" c="dimmed">
              {t('footer.copyright').replace('{year}', new Date().getFullYear().toString())}
            </Text>
          </Group>
        </Stack>
      </Container>
    </footer>
  );
}
