import type { ReactNode } from "react";
import { Box, IconButton, Typography } from "@mui/material";
import { Link } from "react-router";
import { Icon } from "./Icon";
import { ThemeButton } from "./ThemeButton";

export function FocusHeader({
  title,
  backTo,
  backLabel,
  children,
}: {
  title: string;
  backTo: string;
  backLabel: string;
  children?: ReactNode;
}) {
  return (
    <Box component="header" className="focus-header">
      <IconButton component={Link} to={backTo} aria-label={backLabel}>
        <Icon name="ChevronLeft" size={21} />
      </IconButton>
      <Typography component="h1">{title}</Typography>
      <Box className="focus-header-actions">
        {children}
        <ThemeButton tooltip={false} />
      </Box>
    </Box>
  );
}
