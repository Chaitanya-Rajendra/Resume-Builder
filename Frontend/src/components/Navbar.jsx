import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Overview", end: true },
  { to: "/base-cv", label: "My CV" },
  { to: "/generate", label: "Tailor documents" },
  { to: "/tracker", label: "Applications" },
];

export default function Navbar() {
  return (
    <header className="topbar">
      <NavLink className="brand" to="/" aria-label="Jobmate home">
        <span className="brand-mark">J</span>
        <span>jobmate</span>
      </NavLink>
      <nav className="nav-links" aria-label="Main navigation">
        {links.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `nav-link${isActive ? " nav-link-active" : ""}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}