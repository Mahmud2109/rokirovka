import { useRef } from "react";
import { IconButton, InputAdornment, TextField } from "@mui/material";
import { Icon } from "./Icon";

export function SearchField({
  label,
  value,
  onChange,
  fullWidth = false,
  autoFocus = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  fullWidth?: boolean;
  autoFocus?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <TextField
      type="search"
      size="small"
      label={label}
      fullWidth={fullWidth}
      autoFocus={autoFocus}
      value={value}
      inputRef={input}
      inputProps={{ maxLength: 100 }}
      onChange={(event) => onChange(event.target.value)}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Icon name="Search" size={18} />
            </InputAdornment>
          ),
          endAdornment: value ? (
            <InputAdornment position="end">
              <IconButton
                aria-label={label + " — tozalash"}
                className="search-clear"
                onClick={() => {
                  onChange("");
                  input.current?.focus();
                }}
              >
                <Icon name="X" size={16} />
              </IconButton>
            </InputAdornment>
          ) : undefined,
        },
      }}
    />
  );
}
