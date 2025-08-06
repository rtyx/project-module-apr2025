import {rem} from "@mantine/core";
import {YearPickerInput} from '@mantine/dates';
import {IconCalendar} from "@tabler/icons-react";

export function YearRangeFilter({value, onChange}: {
  value: [Date | null, Date | null],
  onChange: (value: [Date | null, Date | null]) => void
}) {
  const icon = <IconCalendar style={{width: rem(18), height: rem(18)}} stroke={1.5}/>;

  return (
    <YearPickerInput leftSection={icon}
                     leftSectionPointerEvents="none"
                     type="range"
                     allowSingleDateInRange
                     clearable
                     value={value}
                     maxDate={new Date(Date.now())}
                     onChange={(rangeValue) => {
                       const [start, end] = rangeValue;
                       onChange([
                         start ? new Date(start) : null,
                         end ? new Date(end) : null
                       ]);
                     }}
                     placeholder="Jahr von und bis"
    />
  );
} 