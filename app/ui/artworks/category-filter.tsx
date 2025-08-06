import { useEffect, useState } from 'react';
import { ActionIcon, MultiSelect, Popover, Tooltip } from '@mantine/core';
import { IconPalette } from '@tabler/icons-react';

interface CategoryFilterProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch('/api/categories');
        if (!response.ok) {
          throw new Error('Failed to fetch categories');
        }
        const data = await response.json();
        // Extract category names from the response
        const categoryNames = data.map((category: { name: string }) => category.name);
        setCategories(categoryNames);
      } catch (error) {
        console.error('Error fetching categories:', error);
        setCategories([]);
      }
    }

    fetchCategories();
  }, []);

  return (
    <Popover width={300} position="bottom" withArrow shadow="md">
      <Popover.Target>
        <Tooltip label="Gattung">
          <ActionIcon 
            variant={value.length > 0 ? 'filled' : 'default'} 
            size="lg" 
            aria-label="categories"
          >
            <IconPalette />
          </ActionIcon>
        </Tooltip>
      </Popover.Target>
      <Popover.Dropdown>
        <MultiSelect
          clearable
          searchable
          hidePickedOptions
          placeholder="Gattung"
          onChange={onChange}
          value={value}
          limit={50}
          data={categories}
          comboboxProps={{ withinPortal: false }}
        />
      </Popover.Dropdown>
    </Popover>
  );
} 