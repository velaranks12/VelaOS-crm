"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/_ui/select";

export type Option = { value: string; label: string };

type PickProps = {
  id?: string;
  label: string;
  value: string;
  options: (Option | string)[];
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  invalid?: boolean;
};

export default function Pick({
  id,
  label,
  value,
  options,
  onChange,
  placeholder = "Choose one",
  className,
  invalid,
}: PickProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        id={id}
        aria-label={label}
        aria-invalid={invalid}
        className={className}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => {
          const item =
            typeof option === "string"
              ? { value: option, label: option }
              : option;
          return (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
