import { Anchor, Text, useMantineColorScheme } from '@mantine/core';
import Link from 'next/link';

export function ArtworkDetailAttributeValue({
  value,
  queryParam,
}: {
  value: string;
  queryParam?: string;
}) {
  const { colorScheme } = useMantineColorScheme();
  const href = queryParam
    ? `/artworks?${queryParam}=${encodeURIComponent(value)}`
    : null;

  if (href) {
    return (
      <Anchor component={Link} href={href} underline="hover">
        <Text
          span
          size="sm"
          c={colorScheme === 'dark' ? 'gray.3' : 'gray.7'}
          style={{ whiteSpace: 'break-spaces' }}
        >
          {value}
        </Text>
      </Anchor>
    );
  } else {
    return (
      <Text
        span
        size="sm"
        c={colorScheme === 'dark' ? 'gray.3' : 'gray.7'}
        style={{ whiteSpace: 'break-spaces' }}
      >
        {value}
      </Text>
    );
  }
}
