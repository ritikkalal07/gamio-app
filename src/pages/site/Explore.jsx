import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, SearchX } from 'lucide-react';
import { ActivityIcon } from '../../components/ActivityIcon.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import PageBand from '../../components/PageBand.jsx';
import { ErrorNote } from '../../components/PageLoader.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { money } from '../../lib/format.js';
import VenueCard from '../../components/VenueCard.jsx';

/** Shared by /play (game first) and /venues (hall first). */
export default function Explore({ mode = 'play' }) {
  const [params, setParams] = useSearchParams();
  const activity = params.get('activity') ?? '';
  const city = params.get('city') ?? '';
  const q = params.get('q') ?? '';

  const { data: meta } = useApi('/meta');
  const { data: activities } = useApi('/activities');
  const venues = useApi('/venues', { activity, city, q });

  const current = useMemo(() => activities?.find((a) => a.slug === activity), [activities, activity]);
  usePageTitle(current ? current.name : mode === 'play' ? 'Play' : 'Venues');

  useEffect(() => {
    const next = new URLSearchParams(params);
    let changed = false;
    const preferredCity = localStorage.getItem('gamio:preferredCity');
    const preferredActivity = localStorage.getItem('gamio:preferredActivity');

    if (!params.has('city') && meta?.cities.includes(preferredCity)) {
      next.set('city', preferredCity);
      changed = true;
    }
    if (
      mode === 'play'
      && !params.has('activity')
      && activities?.some((item) => item.slug === preferredActivity)
    ) {
      next.set('activity', preferredActivity);
      changed = true;
    }
    if (changed) setParams(next, { replace: true });
  }, [activities, meta, mode, params, setParams]);

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });

    if (key === 'activity') {
      if (value) localStorage.setItem('gamio:preferredActivity', value);
      else localStorage.removeItem('gamio:preferredActivity');
    }
    if (key === 'city') {
      if (value) localStorage.setItem('gamio:preferredCity', value);
      else localStorage.removeItem('gamio:preferredCity');
    }
  };

  return (
    <>
      <PageBand
        eyebrow={mode === 'play'
          ? 'What are we playing?'
          : venues.data
            ? `${venues.data.length} ${venues.data.length === 1 ? 'venue' : 'venues'} found`
            : 'Browse venues'}
        title={current ? current.name : mode === 'play' ? 'Pick a game' : 'Find a hall'}
        icon={current?.icon ?? (mode === 'play' ? 'console' : 'carrom')}
        color={current ? `color-mix(in srgb, ${current.color} 70%, #0b1410)` : undefined}
      >
        <p>
          {current
            ? `${current.blurb}${current.fromPrice != null ? ` From ${money(current.fromPrice)} a slot.` : ''}`
            : mode === 'play'
              ? 'Choose a game to see every hall that has it, then pick a table and a time.'
              : 'Every Gamio hall, what it has, and when it’s open.'}
        </p>
      </PageBand>
      <div className="wrap">
        <nav className="explore-switch" aria-label="Choose what to explore">
          <Link
            to={`/play${activity ? `?activity=${encodeURIComponent(activity)}` : ''}`}
            className={`explore-switch__link${mode === 'play' ? ' is-active' : ''}`}
            aria-current={mode === 'play' ? 'page' : undefined}
          >
            <ActivityIcon name="console" />
            <span><strong>Explore games</strong><small>Choose what you want to play</small></span>
          </Link>
          <Link
            to="/venues"
            className={`explore-switch__link${mode === 'venues' ? ' is-active' : ''}`}
            aria-current={mode === 'venues' ? 'page' : undefined}
          >
            <ActivityIcon name="carrom" />
            <span><strong>Find a venue</strong><small>Browse places and availability</small></span>
          </Link>
        </nav>

        {mode === 'play' && (
          <section className="activity-picker" aria-labelledby="activity-picker-title">
            <div className="activity-picker__heading">
              <div>
                <span className="eyebrow">Choose your game</span>
                <h2 id="activity-picker-title">What do you feel like playing?</h2>
              </div>
              {activity && (
                <button className="btn btn--quiet btn--sm" type="button" onClick={() => set('activity', '')}>
                  Clear selection
                </button>
              )}
            </div>
            {activities?.length ? (
              <div className="activity-picker__grid">
                {activities.map((item) => (
                  <button
                    key={item.id}
                    className={`activity-option${activity === item.slug ? ' is-selected' : ''}`}
                    type="button"
                    aria-pressed={activity === item.slug}
                    onClick={() => set('activity', activity === item.slug ? '' : item.slug)}
                    style={{ '--activity-color': item.color }}
                  >
                    <span className="activity-option__icon"><ActivityIcon name={item.icon} /></span>
                    <span className="activity-option__copy">
                      <strong>{item.name}</strong>
                      <small>{item.venueCount} {item.venueCount === 1 ? 'venue' : 'venues'}{item.fromPrice != null ? ` · from ${money(item.fromPrice)}` : ''}</small>
                    </span>
                    <ArrowRight className="activity-option__arrow" />
                  </button>
                ))}
              </div>
            ) : activities && (
              <EmptyState title="Games are on the way">
                Once venues list their activities, you can choose a game here.
              </EmptyState>
            )}
          </section>
        )}

      <div className="filters">
        {mode === 'venues' && (
          <div className="chip-scroll" role="group" aria-label="Filter venues by game">
            <button className="chip" aria-pressed={!activity} onClick={() => set('activity', '')}>
              All games
            </button>
            {activities?.map((a) => (
              <button key={a.id} className="chip" aria-pressed={activity === a.slug} onClick={() => set('activity', a.slug)}>
                <ActivityIcon name={a.icon} style={{ color: activity === a.slug ? 'inherit' : a.color }} /> {a.name}
              </button>
            ))}
          </div>
        )}

        <div className="filters__bar">
          <div className="input-icon">
            <Search />
            <input
              className="input"
              type="search"
              placeholder={mode === 'play' ? 'Search games or areas' : 'Search venues or areas'}
              defaultValue={q}
              onChange={(e) => set('q', e.target.value.trim())}
              aria-label={mode === 'play' ? 'Search games or areas' : 'Search venues or areas'}
            />
          </div>
          <div className="seg" role="group" aria-label="City">
            <button aria-pressed={!city} onClick={() => set('city', '')}>
              All cities
            </button>
            {meta?.cities.map((c) => (
              <button key={c} aria-pressed={city === c} onClick={() => set('city', c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="explore-results__heading">
        <div>
          <span className="eyebrow">{mode === 'play' ? 'Places to play' : 'Around you'}</span>
          <h2>{mode === 'play' ? (current ? `${current.name} venues` : 'Available venues') : 'All venues'}</h2>
        </div>
        {venues.data?.length > 0 && <span className="pill pill--plain">{venues.data.length} listed</span>}
      </div>

      <ErrorNote error={venues.error} onRetry={venues.reload} />

      {venues.error ? null : venues.loading && !venues.data ? (
        <div className="venue-grid">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton" style={{ height: 380, borderRadius: 20 }} />
          ))}
        </div>
      ) : venues.data?.length ? (
        <div className="venue-grid">
          {venues.data.map((v) => (
            <VenueCard key={v.id} venue={v} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<SearchX />}
          title={activity || city || q ? 'No venues match these filters' : 'No venues listed yet'}
        >
          {activity || city || q
            ? 'Try another game or city, or clear your search. You can also browse all venues.'
            : 'Venue listings will appear here once local facilities are added.'}
        </EmptyState>
      )}
      </div>
    </>
  );
}
