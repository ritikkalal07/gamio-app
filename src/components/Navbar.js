import { useEffect, useState } from "react";
import { CalendarCheck2, ChevronDown, LayoutDashboard, LogOut, UserRound, X } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import Logo from "./Logo";

const LINKS = [
  { to: "/play", label: "Play" },
  { to: "/venues", label: "Venues" },
  { to: "/contact", label: "Contact" },
];

function readUser() {
  if (!localStorage.getItem("token")) return null;
  return {
    name: localStorage.getItem("username") || "Player",
    email: localStorage.getItem("email") || "",
    type: localStorage.getItem("user_type") || "user",
  };
}

export default function Navbar() {
  const [user, setUser] = useState(readUser);
  const [accountOpen, setAccountOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setUser(readUser());
    setAccountOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!accountOpen) return undefined;
    const close = (event) => {
      if (!event.target.closest(".account")) setAccountOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [accountOpen]);

  const signOut = () => {
    ["token", "loggedIn", "username", "email", "user_type"].forEach((key) => localStorage.removeItem(key));
    setUser(null);
    setAccountOpen(false);
    setMenuOpen(false);
    navigate("/", { replace: true });
  };

  return (
    <header className={`site-header ${location.pathname === "/" ? "is-overlay" : ""}`}>
      <div className="wrap site-header__inner">
        <Logo />
        <nav className="site-nav" aria-label="Main">
          {LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} className="site-nav__link">{item.label}</NavLink>
          ))}
        </nav>
        <div className="site-header__actions">
          {user ? (
            <div className="account">
              {user.type === "admin" && <Link to="/admin" className="btn btn--sm btn--dark hide-sm"><LayoutDashboard /> Console</Link>}
              <button type="button" className="account__trigger" aria-expanded={accountOpen} onClick={() => setAccountOpen((open) => !open)}>
                <span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span><ChevronDown size={16} />
              </button>
              {accountOpen && (
                <div className="account__menu card">
                  <div className="account__who"><strong>{user.name}</strong><span className="faint">{user.email}</span></div>
                  {user.type === "admin" && <Link to="/admin"><LayoutDashboard /> Admin console</Link>}
                  <Link to="/my-bookings"><CalendarCheck2 /> My bookings</Link>
                  <Link to="/dashboard"><UserRound /> Account</Link>
                  <button type="button" onClick={signOut}><LogOut /> Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn--sm btn--ghost hide-sm">Sign in</Link>
              <Link to="/register" className="btn btn--sm btn--accent hide-sm">Join Gamio</Link>
            </>
          )}
          <button type="button" className="burger" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X /> : <><span /><span /><span /></>}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile">
          {LINKS.map((item) => <Link key={item.to} to={item.to}>{item.label}</Link>)}
          {user ? (
            <>
              {user.type === "admin" && <Link to="/admin">Admin console</Link>}
              <Link to="/my-bookings">My bookings</Link>
              <Link to="/dashboard">Account</Link>
              <button type="button" onClick={signOut}>Sign out</button>
            </>
          ) : <><Link to="/login">Sign in</Link><Link to="/register">Join Gamio</Link></>}
        </nav>
      )}
    </header>
  );
}
