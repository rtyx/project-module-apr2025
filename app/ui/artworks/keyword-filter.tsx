import {useEffect, useState} from "react";
import {ActionIcon, MultiSelect, Popover, Tooltip} from "@mantine/core";
import {IconTag} from "@tabler/icons-react";

interface KeywordFilterProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function KeywordFilter({value, onChange}: KeywordFilterProps) {
  const [keywords, setKeywords] = useState<string[]>([]);

  useEffect(() => {
    async function fetchKeywords() {
      const response = await fetch('/api/keywords');
      const data = await response.json();
      setKeywords(data.keywords);
    }

    fetchKeywords();
  }, []);

  return (
    <Popover width={300} position="bottom" withArrow shadow="md">
      <Popover.Target>
        <Tooltip label="Schlagwörter">
          <ActionIcon variant={value.length > 0 ? 'filled' : 'default'} size="lg" aria-label="keywords">
            <IconTag></IconTag>
          </ActionIcon>
        </Tooltip>
      </Popover.Target>
      <Popover.Dropdown>
        <MultiSelect
          clearable
          searchable
          hidePickedOptions
          placeholder="Schlagwörter auswählen"
          onChange={onChange}
          value={value}
          limit={50}
          data={keywords}
          comboboxProps={{withinPortal: false}}
        />
      </Popover.Dropdown>
    </Popover>
  );
} 