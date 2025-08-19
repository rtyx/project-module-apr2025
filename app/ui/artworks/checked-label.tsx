import { IconAlertCircleFilled, IconCheck } from '@tabler/icons-react';
import { useMantineColorScheme, useMantineTheme } from '@mantine/core';
import styles from './checked-label.module.css';

interface CheckedLabelProps {
  checked: boolean;
}

export function CheckedLabel({ checked }: CheckedLabelProps) {
  const theme = useMantineTheme();
  const { colorScheme } = useMantineColorScheme();

  // Determine colors based on the theme and color scheme
  const backgroundColor = checked
    ? colorScheme === 'dark'
      ? theme.colors.dark[5]
      : theme.colors.gray[1]
    : theme.colors.red[6];

  const color = checked
    ? colorScheme === 'dark'
      ? theme.colors.dark[0]
      : theme.colors.dark[9]
    : theme.white;

  return (
    <div className={styles.paper}>
      <label
        className={`${styles.label} ${checked ? styles.checked : styles.unchecked}`}
        style={{
          backgroundColor,
          color,
        }}
      >
        <span className={styles.icon}>
          {checked ? (
            <IconCheck size="1em" />
          ) : (
            <IconAlertCircleFilled size="1em" />
          )}
        </span>
        <span>{checked ? 'Angaben überprüft' : 'Angaben nicht überprüft'}</span>
      </label>
    </div>
  );
}
