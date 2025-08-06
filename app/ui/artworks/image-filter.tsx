import {ActionIcon, Tooltip} from "@mantine/core";
import {IconPhotoCheck} from "@tabler/icons-react";

interface ImageFilterProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function ImageFilter({checked, onChange}: ImageFilterProps) {
  return <Tooltip label="Nur mit Bild">
    <ActionIcon variant={checked ? 'filled' : 'default'} size="lg" aria-label="list"
                onClick={() => onChange(!checked)}>
      <IconPhotoCheck></IconPhotoCheck>
    </ActionIcon>
  </Tooltip>;
} 