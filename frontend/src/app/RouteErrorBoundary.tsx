import { Component, type ReactNode } from "react";
import { Button } from "@mui/material";
import { Icon } from "../shared/Icon";

export class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="empty-state route-error" role="alert">
        <Icon name="RotateCcw" size={32} />
        <h1>Sahifani qayta ochib ko‘ring.</h1>
        <p>Ulanish yoki sahifa yuklanishida uzilish bo‘ldi.</p>
        <Button variant="contained" onClick={() => window.location.reload()}>
          Qayta yuklash
          <Icon name="RotateCcw" size={17} />
        </Button>
      </div>
    ) : (
      this.props.children
    );
  }
}
