import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__grid">
        <div className="stack" style={{ "--gap": "14px" }}>
          <Logo />
          <p className="muted" style={{ maxWidth: "34ch" }}>
            Find a game, check venue availability, and book your next session with Gamio.
          </p>
        </div>
        <div className="site-footer__col">
          <h4>Play</h4>
          <Link to="/play">Browse games</Link>
          <Link to="/venues">Venues</Link>
          <Link to="/my-bookings">My bookings</Link>
        </div>
        <div className="site-footer__col">
          <h4>Help</h4>
          <Link to="/contact">Contact us</Link>
          <Link to="/login">Sign in</Link>
          <Link to="/admin">Admin console</Link>
        </div>
      </div>
      <div className="wrap site-footer__base">
        <span className="mono faint">© {new Date().getFullYear()} Gamio</span>
        <span className="mono faint">Find your next game.</span>
      </div>
    </footer>
  );
}
