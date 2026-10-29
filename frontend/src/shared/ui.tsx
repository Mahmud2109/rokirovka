import { Alert, Skeleton, Button } from "@mui/material";
import { Link } from "react-router";
import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { usePageTitle } from "./usePageTitle";

export function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  usePageTitle(title);
  return (
    <div className="page-intro">
      <div>
        <div className="eyebrow">
          <span />
          {eyebrow}
        </div>
        <h1>{title.replace(/\.$/, "")}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function SectionTitle({
  eyebrow,
  title,
  to,
  label = "Barchasini ko‘rish",
}: {
  eyebrow?: string;
  title: string;
  to?: string;
  label?: string;
}) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <span className="overline">{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
      {to && (
        <Link className="text-link" to={to}>
          {label}
          <Icon name="ArrowUpRight" size={17} />
        </Link>
      )}
    </div>
  );
}
export function Loading({ count = 3 }: { count?: number }) {
  return (
    <div className="card-grid" aria-label="Yuklanmoqda" aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton
          key={i}
          variant="rounded"
          height={210}
          sx={{ borderRadius: "18px" }}
        />
      ))}
    </div>
  );
}
export function ErrorMessage({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return message ? (
    <Alert
      severity="error"
      sx={{ my: 2 }}
      action={
        onRetry ? (
          <Button color="inherit" size="small" onClick={onRetry}>
            Qayta urinish
          </Button>
        ) : undefined
      }
    >
      {message}
    </Alert>
  ) : null;
}
export function Empty({
  title,
  text,
  to,
  action,
  onAction,
}: {
  title: string;
  text: string;
  to?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="empty-state">
      <Icon name="Compass" size={36} />
      <h3>{title}</h3>
      <p>{text}</p>
      {to && (
        <Button component={Link} to={to} variant="contained">
          {action || "Boshlash"}
        </Button>
      )}
      {!to && onAction && (
        <Button onClick={onAction} variant="outlined">
          {action || "Filtrlarni tozalash"}
        </Button>
      )}
    </div>
  );
}
export function Pill({
  children,
  color,
}: {
  children: ReactNode;
  color?: string;
}) {
  return (
    <span
      className="pill"
      style={color ? { background: color, color: "#26372b" } : {}}
    >
      {children}
    </span>
  );
}
export function ProgressBar({
  value,
  label = "Bajarilish",
}: {
  value: number;
  label?: string;
}) {
  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}
