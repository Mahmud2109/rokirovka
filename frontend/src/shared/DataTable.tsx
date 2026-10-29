import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icon";
import { Paper, TableContainer } from "@mui/material";

export function DataTable({
  label,
  children,
  panel = true,
}: {
  label: string;
  children: ReactNode;
  panel?: boolean;
}) {
  const id = useId();
  const area = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const node = area.current;
    if (!node) return;
    const update = () => setOverflow(node.scrollWidth > node.clientWidth + 1);
    const observer = new ResizeObserver(update);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    update();
    return () => observer.disconnect();
  }, []);
  return (
    <Paper className={"data-table" + (panel ? " panel" : "")}>
      {overflow && (
        <div className="table-scroll-hint" id={id}>
          <Icon name="MoveHorizontal" size={15} />
          Jadvalni yon tomonga suring
        </div>
      )}
      <TableContainer
        className="table-scroll"
        ref={area}
        role="region"
        aria-label={label}
        aria-describedby={overflow ? id : undefined}
        tabIndex={overflow ? 0 : undefined}
      >
        {children}
      </TableContainer>
    </Paper>
  );
}
