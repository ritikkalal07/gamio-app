import { Clock3, MapPin } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import PageLoader, { ErrorNote } from "../components/PageLoader";
import VenueArt from "../components/VenueArt";
import { useApi } from "../hooks/useApi";
import { usePageTitle } from "../hooks/usePageTitle";
import { clock, money } from "../lib/format";

export default function VenueDetails() {
  const { id } = useParams();
  const venue = useApi(`/venues/${id}`);
  const game = venue.data;
  usePageTitle(game?.name);

  if (venue.loading) return <PageLoader label="Loading venue" />;
  if (venue.error) {
    return <div className="wrap" style={{ paddingTop: 40 }}><ErrorNote error={venue.error} onRetry={venue.reload} /></div>;
  }
  if (!game) {
    return (
      <div className="wrap" style={{ paddingTop: 40 }}>
        <div className="empty">
          <h3>Venue not found</h3>
          <p>It may have been removed or is no longer available.</p>
          <Link className="btn btn--accent" to="/venues">Browse venues</Link>
        </div>
      </div>
    );
  }

  const resource = game.resources[0];
  return (
    <div className="wrap">
      <section className="venue-hero">
        <VenueArt venue={game} />
        <div className="venue-hero__card card">
          <div className="spread">
            <span className="eyebrow">{game.city}</span>
            <span className={`pill ${game.openNow ? "pill--ok" : ""}`}>
              {game.openNow ? "Open now" : `Opens ${clock(game.opensAt)}`}
            </span>
          </div>
          <h1 style={{ marginTop: 8 }}>{game.name}</h1>
          <p className="muted" style={{ marginTop: 10, maxWidth: "70ch" }}>{game.description || game.tagline}</p>
          <div className="venue-facts">
            <span><MapPin /> {game.city}</span>
            <span><Clock3 /> {clock(game.opensAt)} – {clock(game.closesAt)}</span>
          </div>
        </div>
      </section>

      <div className="book-layout">
        <section className="book-step">
          <h2 className="book-step__title"><span className="book-step__num">1</span> Venue details</h2>
          <div className="resource-list">
            <div className="resource-option" aria-label={`${game.name} venue`}>
              <strong>{game.name}</strong>
              <span className="mono faint">{money(resource.price)} per slot</span>
              <span className="faint" style={{ fontSize: 13 }}>Up to {resource.capacity} players</span>
            </div>
          </div>
          <p className="muted" style={{ marginTop: 18 }}>View availability, select a date and time, and continue to booking.</p>
        </section>

        <aside className="summary card">
          <div className="summary__head">
            <span className="eyebrow" style={{ color: "#9aa49d" }}>Your booking</span>
            <h3 style={{ marginTop: 6 }}>{game.name}</h3>
            <span style={{ fontSize: 14, opacity: 0.75 }}>{game.city}</span>
          </div>
          <div className="summary__body">
            <div className="summary__line"><span>Price</span><strong>{money(game.price)} / slot</strong></div>
            <div className="summary__line"><span>Players</span><strong>Up to {game.players}</strong></div>
            <Link className="btn btn--accent btn--lg btn--block" to={`/book/${id}`}>Choose a slot</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
