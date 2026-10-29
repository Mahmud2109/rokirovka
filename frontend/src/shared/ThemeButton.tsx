import { IconButton, Tooltip } from "@mui/material";
import { useAppearance } from "../app/providers/Appearance";
import { Icon } from "./Icon";
export function ThemeButton() {
  const { dark, toggleTheme } = useAppearance();
  const label = dark ? "Yorug‘ ko‘rinish" : "Qorong‘i ko‘rinish";
  return (
    <Tooltip title={label}>
      <IconButton aria-label={label} onClick={toggleTheme}>
        <Icon name={dark ? "Sun" : "Moon"} size={19} />
      </IconButton>
    </Tooltip>
  );
}
