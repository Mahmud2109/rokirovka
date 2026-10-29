import { Box, ButtonBase, Typography } from "@mui/material";
import { Link } from "react-router";
import { Icon } from "./Icon";

export interface SetupMode {
  value: string;
  title: string;
  description: string;
  icon: string;
  to?: string;
}

export function SetupModePicker({
  label,
  modes,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  modes: readonly SetupMode[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <Box className="setup-mode-picker">
      <Typography component="h2" className="setup-section-label">
        {label}
      </Typography>
      <Box className="setup-mode-group" role="group" aria-label={label}>
        {modes.map((mode) => {
          const active = value === mode.value;
          const content = (
            <>
              <span className="setup-mode-icon">
                <Icon name={mode.icon} size={21} />
              </span>
              <span className="setup-mode-copy">
                <strong>{mode.title}</strong>
                <span>{mode.description}</span>
              </span>
              <Icon
                name={
                  active
                    ? "CheckCircle2"
                    : mode.to
                      ? "ArrowUpRight"
                      : "ChevronRight"
                }
                size={17}
              />
            </>
          );
          const common = {
            className: "setup-mode" + (active ? " is-selected" : ""),
            disabled,
          };
          return mode.to ? (
            <ButtonBase
              {...common}
              component={Link}
              to={mode.to}
              key={mode.value}
            >
              {content}
            </ButtonBase>
          ) : (
            <ButtonBase
              {...common}
              type="button"
              key={mode.value}
              aria-pressed={active}
              onClick={() => onChange(mode.value)}
            >
              {content}
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
}
