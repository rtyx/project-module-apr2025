'use client';

import { useTranslations } from '@/app/i18n/hooks/use-translations';
import { localeFlags, localeNames } from '@/app/i18n/settings';
import { ActionIcon, Group, Menu, Text } from '@mantine/core';
import { IconLanguage } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import styles from './language-switcher.module.css';

export function LanguageSwitcher() {
  const { locale, otherLocales, changeLocale } = useTranslations();
  const [opened, setOpened] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Avoid SSR/client hydration ID mismatch by rendering only after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLocaleChange = (newLocale: string) => {
    changeLocale(newLocale as any);
    setOpened(false);
  };

  if (!mounted) return null;

  return (
    <Menu
      opened={opened}
      onChange={setOpened}
      position="bottom-end"
      shadow="md"
      width={200}
    >
      <Menu.Target>
        <ActionIcon
          variant="subtle"
          size="lg"
          className={styles.trigger}
          aria-label="Change language"
        >
          <IconLanguage size={20} />
        </ActionIcon>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Label>Language / Sprache</Menu.Label>

        {/* Current locale */}
        <Menu.Item
          className={styles.currentLocale}
          leftSection={
            <span className={styles.flag}>{localeFlags[locale]}</span>
          }
          disabled
        >
          <Group justify="space-between" w="100%">
            <Text size="sm" fw={500}>
              {localeNames[locale]}
            </Text>
            <Text size="xs" c="dimmed">
              Current
            </Text>
          </Group>
        </Menu.Item>

        <Menu.Divider />

        {/* Other locales */}
        {otherLocales.map(otherLocale => (
          <Menu.Item
            key={otherLocale}
            leftSection={
              <span className={styles.flag}>{localeFlags[otherLocale]}</span>
            }
            onClick={() => handleLocaleChange(otherLocale)}
            className={styles.localeOption}
          >
            <Text size="sm">{localeNames[otherLocale]}</Text>
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
