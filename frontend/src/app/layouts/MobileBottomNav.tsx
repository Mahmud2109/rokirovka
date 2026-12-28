import { NavLink } from "react-router";
import { Icon } from "../../shared/Icon";

const ITEMS = [
  { to: "/", label: "Bosh sahifa", icon: "Home", end: true },
  { to: "/learn", label: "O‘rganish", icon: "GraduationCap" },
  { to: "/puzzles", label: "Mashqlar", icon: "Target" },
  { to: "/play", label: "O‘ynash", icon: "Swords" },
  { to: "/dashboard", label: "Profil", icon: "UserRound" },
];

export function MobileBottomNav() {
  return (
    <nav className="rk-bottom-nav" aria-label="Mobil navigatsiya">
      {ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            "rk-bottom-nav__item" + (isActive ? " is-active" : "")
          }
        >
          <Icon name={item.icon} size={20} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
