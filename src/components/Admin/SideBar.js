import { CalendarDays, CreditCard, LayoutDashboard, LogOut, MapPin, MessageSquare, Plus, Upload, Users } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";

const links = [
  { label: "Overview", to: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Venues", to: "/admin/venues", icon: MapPin },
  { label: "Games", to: "/admin/gameslist", icon: Plus },
  { label: "Manage slots", to: "/admin/adminslotspage", icon: CalendarDays },
  { label: "Bookings", to: "/admin/bookings", icon: CalendarDays },
  { label: "Payments", to: "/admin/payments", icon: CreditCard },
  { label: "People", to: "/admin/users", icon: Users },
  { label: "Feedback", to: "/admin/adminfeedback", icon: MessageSquare },
  { label: "Bulk upload", to: "/admin/bulkupload", icon: Upload },
];

export default function SideBar() {
  const navigate = useNavigate();
  const username = localStorage.getItem("username") || "Admin";
  const signOut = () => {
    ["token", "loggedIn", "username", "email", "user_type"].forEach((key) => localStorage.removeItem(key));
    navigate("/login", { replace: true });
  };

  return (
    <aside className="console-side">
      <Link className="console-brand" to="/admin" aria-label="Gamio console">
        <span className="console-brand__mark">G</span><span>gamio<em>console</em></span>
      </Link>
      <nav className="console-nav" aria-label="Admin navigation">
        <span className="console-nav__label">Manage</span>
        {links.map(({ label, to, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `console-nav__link${isActive ? " active" : ""}`}>
            <Icon aria-hidden="true" /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="console-side__bottom">
        <Link className="console-nav__link" to="/"><MapPin aria-hidden="true" /><span>Player site</span></Link>
        <div className="console-me">
          <span className="console-me__avatar">{username.slice(0, 1).toUpperCase()}</span>
          <span className="console-me__name">{username}</span>
          <button type="button" className="console-me__out" aria-label="Sign out" onClick={signOut}><LogOut size={17} /></button>
        </div>
      </div>
    </aside>
  );
}
