'use client';

import React from 'react';
import { Group, Title } from '@mantine/core';
import { kunsthausDin } from '@/app/ui/fonts';

export function Header() {
  return (
    <Group h="100%" px="md">
              <Title order={1} className={kunsthausDin.className}>
          Art Gallery
        </Title>
    </Group>
  );
} 