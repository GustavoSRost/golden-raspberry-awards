import { NavLink } from 'react-router';

export default function Sidebar() {
  return (
    <nav className="sidebar" aria-label="Main">
      <NavLink to="/" end className="sidebar__link">
        Dashboard
      </NavLink>
      <NavLink to="/list" className="sidebar__link">
        List
      </NavLink>
    </nav>
  );
}
