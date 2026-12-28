import { useEffect, useState } from "react";

export function BrandSplashLoader() {
  const [phase, setPhase] = useState<"visible" | "fading" | "gone">("visible");

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setPhase("fading"), 760);
    const hideTimer = window.setTimeout(() => setPhase("gone"), 1240);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      className={`rk-splash${phase === "fading" ? " rk-splash--hide" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Rokirovka yuklanmoqda"
    >
      <div className="rk-splash__glow" aria-hidden="true" />
      <div className="rk-splash__content">
        <div className="rk-splash__emblem">
          <div className="rk-splash__ring" aria-hidden="true" />
          <svg
            className="rk-splash__rook"
            viewBox="0 0 40 44"
            aria-hidden="true"
          >
            <path
              d="M6 3v12l6 6v14H6v6h28v-6h-6V21l6-6V3h-8v9h-4V3h-4v9h-4V3z"
              fill="currentColor"
            />
          </svg>
        </div>

        <div className="rk-splash__wordmark">
          rokirovka<span>.</span>
        </div>

        <div className="rk-splash__track" aria-hidden="true">
          <div className="rk-splash__bar" />
        </div>

        <div className="rk-splash__squares" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

export function RouteProgressBar({ triggerKey }: { triggerKey: string }) {
  const [state, setState] = useState<"idle" | "running" | "done">("idle");

  useEffect(() => {
    setState("running");
    const t1 = window.setTimeout(() => setState("done"), 360);
    const t2 = window.setTimeout(() => setState("idle"), 640);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [triggerKey]);

  if (state === "idle") return null;

  return (
    <div className="rk-route-progress" aria-hidden="true">
      <div
        className={`rk-route-progress__bar${state === "done" ? " is-done" : ""}`}
      />
    </div>
  );
}

export function RouteSkeletonLoader() {
  return (
    <div className="rk-skeleton" role="status" aria-label="Sahifa yuklanmoqda">
      <div className="rk-sk-row">
        <div className="rk-sk rk-sk-title" />
        <div className="rk-sk rk-sk-pill" />
      </div>
      <div className="rk-sk rk-sk-sub" />
      <div className="rk-sk-grid">
        <div className="rk-sk rk-sk-card" />
        <div className="rk-sk rk-sk-card" />
        <div className="rk-sk rk-sk-card" />
      </div>
      <div className="rk-sk rk-sk-wide" />
    </div>
  );
}
