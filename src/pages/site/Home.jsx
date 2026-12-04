import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ActivityIcon, Glyph } from '../../components/ActivityIcon.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { ErrorNote } from '../../components/PageLoader.jsx';
import Reveal from '../../components/Reveal.jsx';
import VenueCard from '../../components/VenueCard.jsx';
import GameShowcase from '../../components/showcase/GameShowcase.jsx';
import VideoHero from '../../components/showcase/VideoHero.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { dayLabel, money } from '../../lib/format.js';

function NextFreeBoard() {
  const { data, loading, error, reload } = useApi('/highlights');
  const { data: meta } = useApi('/meta');
  const slots = data?.nextOpen ?? [];
  const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

  return (
    <aside className="board card" aria-label="Next free slots">
      <div className="board__head">
        <span>
          Next free <strong>·</strong> live
        </span>
        <span>Updated {now}</span>
      </div>
      {loading && !data
        ? Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="board__row">
              <span className="skeleton" style={{ width: 30, height: 30, opacity: 0.15 }} />
              <span className="skeleton" style={{ height: 16, opacity: 0.15 }} />
              <span />
              <span />
            </div>
          ))
        : error ? (
            <ErrorNote error={error} onRetry={reload} />
          ) : slots.length ? slots.map((slot, i) => (
            <Link
              key={slot.resourceId}
              to={`/book/${slot.resourceId}?date=${slot.date}&start=${slot.start}`}
              className="board__row"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <Glyph activity={slot.activity} size="sm" />
              <span className="board__what">
                <strong>{slot.activity.name}</strong>
                <span>
                  {slot.resource} · {slot.venue.name}
                </span>
              </span>
              <span className="board__price">{money(slot.price)}</span>
              <span className="board__time">
                <small>{dayLabel(slot.date)}</small>
                {slot.start}
              </span>
            </Link>
          )) : (
            <div className="board__empty" role="status">No available slots listed right now.</div>
          )}
      {!error && (
        <div className="board__foot">
          {slots.length
            ? `${meta?.cities?.join(' · ') || 'Slots available today'} · tap a row to book.`
            : 'Availability appears here when venues publish open slots.'}
        </div>
      )}
    </aside>
  );
}

function Ticker({ activities }) {
  if (!activities?.length) return null;
  const items = [...activities, ...activities];
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker__track">
        {items.map((a, i) => (
          <span key={i} className="ticker__item">
            <ActivityIcon name={a.icon} /> {a.name}
          </span>
        ))}
      </div>
    </div>
  );
}

function SectionHead({ index, label, title, children }) {
  return (
    <Reveal className="section__head">
      <div>
        <span className="section__index">
          <b>{index}</b> {label}
        </span>
        <h2 className="section__title">{title}</h2>
      </div>
      {children}
    </Reveal>
  );
}

const STEPS = [
  ['Find a game and venue', 'Browse venues by game and location. Check the listed price before you choose a time.'],
  ['Choose an available slot', 'Pick a date and time, add your booking details, and reserve your session.'],
  ['Complete checkout', 'Pay through PayPal to confirm your booking. Find your reservation in your account.'],
];

const CONSOLE_ROLES = [
  ['Admin', 'Venues, games & slots', 'Manage the venue listings and available booking times.'],
  ['Admin', 'Bookings & payments', 'Review bookings, cancellation status and payment records.'],
  ['Admin', 'People & feedback', 'Manage user access and review messages from players.'],
];

export default function Home() {
  usePageTitle(null);
  const { data: activities, error: activitiesError, reload: reloadActivities } = useApi('/activities');
  const { data: venues, error: venuesError, reload: reloadVenues } = useApi('/venues');
  const isSignedIn = Boolean(localStorage.getItem('token'));
  const firstName = localStorage.getItem('username')?.trim().split(/\s+/)[0];
  const preferredActivity = activities?.find(
    (activity) => activity.slug === localStorage.getItem('gamio:preferredActivity')
  );

  return (
    <>
      <VideoHero />

      {isSignedIn && (
        <section className="welcome-strip">
          <div className="wrap welcome-strip__inner">
            <div className="welcome-strip__greeting">
              <span className="welcome-strip__avatar" aria-hidden="true">
                {(firstName || 'P').slice(0, 1).toUpperCase()}
              </span>
              <div>
                <span className="eyebrow">Your Gamio home</span>
                <h2>Welcome back{firstName ? `, ${firstName}` : ''}.</h2>
                <p>{preferredActivity ? `Ready for ${preferredActivity.name}? Pick a venue and time.` : 'Pick a game or browse venues to plan your next session.'}</p>
              </div>
            </div>
            <div className="welcome-strip__actions">
              {preferredActivity && (
                <Link to={`/play?activity=${preferredActivity.slug}`} className="btn btn--primary">
                  Continue with {preferredActivity.name} <ArrowRight />
                </Link>
              )}
              <Link to="/my-bookings" className="btn btn--ghost">
                My bookings <ArrowUpRight />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="live">
        <div className="wrap live__grid">
          <Reveal className="live__copy">
            <span className="eyebrow live__eyebrow">
              <span className="live-dot" /> Venues and availability
            </span>
            <h2 className="live__title">
              Free in the next <span className="scribble">few hours.</span>
            </h2>
            <p className="live__lede">
              Explore available venues, check live slot availability, and reserve your next game.
            </p>
            <div className="live__chips">
              {activities?.slice(0, 8).map((a) => (
                <Link key={a.id} to={`/play?activity=${a.slug}`} className="live__chip" style={{ '--chip': a.color }}>
                  <ActivityIcon name={a.icon} /> {a.name}
                </Link>
              ))}
              <Link to="/play" className="live__chip live__chip--all">
                All games <ArrowRight />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <NextFreeBoard />
          </Reveal>
        </div>
        <Ticker activities={activities} />
      </section>

      <GameShowcase activities={activities || []} />

      <section className="section">
        <div className="wrap">
          <SectionHead index="01" label="The games" title="Find your next game.">
            <p className="section__lede">
              Browse activities and venues currently listed on Gamio.
            </p>
          </SectionHead>
          <ErrorNote error={activitiesError} onRetry={reloadActivities} />
          {activities?.length ? (
            <div className="bento">
              {activities.map((a, i) => (
                <Reveal
                  key={a.id}
                  delay={(i % 4) * 70}
                  className={`bento__cell ${i === 0 ? 'bento__cell--hero' : ''} ${i === activities.length - 1 ? 'bento__cell--wide' : ''}`}
                >
                  <Link to={`/play?activity=${a.slug}`} className="bento__tile" style={{ '--tile': a.color }}>
                    <span className="bento__art" aria-hidden="true">
                      <ActivityIcon name={a.icon} />
                    </span>
                    <span className="bento__top">
                      <span className="bento__count">{String(i + 1).padStart(2, '0')}</span>
                      <ArrowUpRight className="bento__arrow" />
                    </span>
                    <span className="bento__body">
                      <h3>{a.name}</h3>
                      <p>{a.blurb}</p>
                      <span className="bento__meta">
                        {a.resourceCount ? `from ${money(a.fromPrice)}` : 'coming soon'} · {a.venueCount}{' '}
                        {a.venueCount === 1 ? 'hall' : 'halls'}
                      </span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          ) : activities && (
            <EmptyState title="No games listed yet">
              Game listings will appear here once they are added.
            </EmptyState>
          )}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <SectionHead index="02" label="How it works" title="Three steps to the table." />
          <div className="stubs">
            {STEPS.map(([title, copy], i) => (
              <Reveal key={title} delay={i * 120} className="stub">
                <span className="stub__num">0{i + 1}</span>
                <div className="stub__rule" />
                <h3>{title}</h3>
                <p>{copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <SectionHead index="03" label="The halls" title="Explore Gamio venues.">
            <Link to="/venues" className="btn btn--ghost">
              All venues <ArrowUpRight />
            </Link>
          </SectionHead>
          <ErrorNote error={venuesError} onRetry={reloadVenues} />
          {venues?.length ? (
            <div className="venue-grid venue-grid--pairs">
              {venues.map((v, i) => (
                <Reveal key={v.id} delay={(i % 2) * 120}>
                  <VenueCard venue={v} />
                </Reveal>
              ))}
            </div>
          ) : venues && (
            <EmptyState title="No venues listed yet">
              Venue listings will appear here once they are added.
            </EmptyState>
          )}
        </div>
      </section>

      <section className="wrap">
        <Reveal className="pitch">
          <div className="pitch__grid">
            <div>
              <span className="pitch__role">For Gamio administrators</span>
              <h2 style={{ marginTop: 18 }}>Manage your venue operations.</h2>
              <p>
                Review bookings, manage listings and slots, and keep track of payments through the admin console.
              </p>
              <Link to="/login" className="btn btn--lg" style={{ marginTop: 26 }}>
                Open the admin console <ArrowRight />
              </Link>
            </div>
            <div className="pitch__list">
              {CONSOLE_ROLES.map(([role, title, copy]) => (
                <div key={title} className="pitch__item">
                  <span className="pitch__role">{role}</span>
                  <div>
                    <strong>{title}</strong>
                    <span>{copy}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <section className="wrap" style={{ marginTop: 'clamp(56px, 8vw, 96px)' }}>
        <Reveal className="closer">
          <span className="closer__ball" aria-hidden="true">
            <span>8</span>
          </span>
          <h2 className="closer__title">
            Your table&apos;s
            <br />
            waiting.
          </h2>
          <div className="closer__side">
            <p>Browse listed venues, choose an available time, and book your next game.</p>
            <Link to="/play" className="vhero__btn">
              Find a free slot <ArrowUpRight />
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
