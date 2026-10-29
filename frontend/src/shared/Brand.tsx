import { Link } from "react-router";
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Rokirovka bosh sahifa">
      <span className="brand-mark">
        <svg viewBox="0 0 40 44" aria-hidden="true">
          <path
            d="M6 3v12l6 6v14H6v6h28v-6h-6V21l6-6V3h-8v9h-4V3h-4v9h-4V3z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span>
        rokirovka<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
