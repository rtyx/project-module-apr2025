'use client';

import { Container, Stack, Text, Title } from '@mantine/core';
import classes from './hero-section.module.css';

export function HeroSection() {
  return (
    <section className={classes.hero}>
      <Container size="lg">
        <Stack gap="xl" className={classes.contentStack}>
          <Title order={1} size="h1" fw={700} className={classes.title}>
            Sammlung Online
          </Title>

          <Text size="lg" fw={500} className={classes.lede}>
            Unsere stetig wachsende Sammlung umfasst über 100'000 Werke –
            Gemälde, Skulpturen, Installationen, Zeichnungen, Druckgrafiken,
            Fotografien, Videos und Medienkunst – aus elf Jahrhunderten, vom
            europäischen Mittelalter bis heute.
          </Text>

          <Stack gap="md">
            <Text size="md" c="dimmed">
              Das Fotografieren, Recherchieren und Digitalisieren der Bestände
              ist ein Langzeitprojekt. Aktuell ist nur ein Teil online
              zugänglich. Wöchentlich kommen neue Werke hinzu, mit Fokus auf
              aktuell ausgestellte Objekte und Neuzugänge.
            </Text>

            <Text size="md" c="dimmed">
              Für gemeinfreie Kunstwerke stellen wir hochauflösende Bilder
              kostenfrei bereit. Stöbern Sie in der Sammlung, suchen Sie gezielt
              oder entdecken Sie unsere kuratierten Themengruppen. Vermissen Sie
              ein Werk? Schreiben Sie uns – möglicherweise erscheint es bald
              online.
            </Text>
          </Stack>

          <Text size="xs" c="dimmed" className={classes.credit}>
            Bildnachweis: Sammlung Kunsthaus Zürich
          </Text>
        </Stack>
      </Container>
    </section>
  );
}
