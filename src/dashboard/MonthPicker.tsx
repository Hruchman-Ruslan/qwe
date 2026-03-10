import * as SelectPrimitive from '@radix-ui/react-select';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState } from 'react';
import { Calendar } from 'lucide-react';

export function MonthPicker(
  props: React.ComponentProps<typeof SelectPrimitive.Root> & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (v: string) => void;

    // Sorted descending. So current month in index 0.
    months: { name: string; value: number }[];
  }
) {
  const { months } = props;
  const [currentMonthInUTC] = useState(new Date().getUTCMonth());

  return (
    <Select {...props}>
      <SelectTrigger className="min-w-[100px]">
        <Calendar />
        <SelectValue placeholder="Any time" />
      </SelectTrigger>
      <SelectContent className="ml-auto">
        <SelectGroup>
          <SelectItem value="all">Any time</SelectItem>
        </SelectGroup>
        <SelectGroup>
          {currentMonthInUTC !== 11 && <SelectLabel>This year</SelectLabel>}
          {months
            .filter((_m) => _m.value <= currentMonthInUTC)
            .map((month) => (
              <SelectItem key={month.name} value={month.name}>
                {month.name}
              </SelectItem>
            ))}
        </SelectGroup>
        {currentMonthInUTC !== 11 && (
          <SelectGroup>
            <SelectLabel>Last year</SelectLabel>
            {months
              .filter((_m) => _m.value > currentMonthInUTC)
              .map((month) => (
                <SelectItem key={month.name} value={month.name}>
                  {month.name}
                </SelectItem>
              ))}
          </SelectGroup>
        )}
        <SelectGroup>
          <SelectLabel>Older</SelectLabel>
          <SelectItem value="yearolder">More than a year</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
