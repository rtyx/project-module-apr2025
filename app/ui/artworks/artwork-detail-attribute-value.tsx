import { Anchor, Text } from '@mantine/core';
import Link from 'next/link';

export function ArtworkDetailAttributeValue({ value, queryParam }: { value: string, queryParam?: string }) {
  const href = queryParam ? `/artworks?${queryParam}=${encodeURIComponent(value)}` : null;

  if (href) {
    return <Anchor component={Link} href={href} underline="hover">
      <Text span size="lg" style={{ whiteSpace: 'break-spaces' }}>
        {value}
      </Text>
    </Anchor>;
  } else {
    return (<Text span size="lg" style={{ whiteSpace: 'break-spaces' }}>
      {value}
    </Text>);
  }
} 