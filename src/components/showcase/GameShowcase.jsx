import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BowlingFigure, PaddleFigure, PoolFigure, ShuttleFigure } from './Figurines.jsx';

const FIGURES = [PoolFigure, PaddleFigure, BowlingFigure, ShuttleFigure];

const DURATION = 650;

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.innerWidth < 640);
  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return mobile;
}

function roleOf(index, active, count) {
  if (index === active) return 'center';
  if (index === (active + count - 1) % count) return 'left';
  if (index === (active + 1) % count) return 'right';
  return 'back';
}

function placement(role, mobile) {
  switch (role) {
    case 'center':
      return {
        transform: `translateX(-50%) scale(${mobile ? 1.25 : 1.6})`,
        filter: 'blur(0)',
        opacity: 1,
        zIndex: 20,
        left: '50%',
        height: mobile ? '46%' : '52%',
        bottom: mobile ? '24%' : '12%',
      };
    case 'left':
    case 'right':
      return {
        transform: 'translateX(-50%) scale(1)',
        filter: 'blur(2px)',
        opacity: 0.85,
        zIndex: 10,
        left: role === 'left' ? (mobile ? '18%' : '28%') : mobile ? '82%' : '72%',
        height: mobile ? '16%' : '28%',
        bottom: mobile ? '32%' : '12%',
      };
    default:
      return {
        transform: 'translateX(-50%) scale(1)',
        filter: 'blur(4px)',
        opacity: 1,
        zIndex: 5,
        left: '50%',
        height: mobile ? '13%' : '22%',
        bottom: mobile ? '32%' : '12%',
      };
  }
}

export default function GameShowcase({ activities = [] }) {
  const [active, setActive] = useState(0);
  const [animating, setAnimating] = useState(false);
  const mobile = useIsMobile();
  const slides = activities.map((activity, index) => ({
    key: activity.slug,
    word: activity.name,
    title: activity.name,
    copy: activity.blurb,
    bg: activity.color,
    Figure: FIGURES[index % FIGURES.length],
  }));
  const count = slides.length;
  const activeIndex = count ? active % count : 0;

  const go = useCallback(
    (dir) => {
      if (animating) return;
      setAnimating(true);
      setActive((i) => (dir === 'next' ? (i + 1) % count : (i + count - 1) % count));
      setTimeout(() => setAnimating(false), DURATION);
    },
    [animating, count],
  );

  if (!count) return null;
  const slide = slides[activeIndex];

  return (
    <section
      className="showcase"
      style={{ '--show-bg': slide.bg }}
      aria-roledescription="carousel"
      aria-label="Games at Gamio"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go('next');
        if (e.key === 'ArrowLeft') go('prev');
      }}
    >
      <div className="showcase__grain" aria-hidden="true" />

      <div className="showcase__ghost" aria-hidden="true">
        {slides.map((s, i) => (
          <span key={s.key} className={i === activeIndex ? 'is-on' : ''}>
            {s.word}
          </span>
        ))}
      </div>

      <span className="showcase__brand">Gamio · Explore games</span>

      <div className="showcase__stage">
        {slides.map(({ key, Figure }, i) => (
          <div key={key} className="showcase__item" style={placement(roleOf(i, activeIndex, count), mobile)} aria-hidden={i !== activeIndex}>
            <Figure />
          </div>
        ))}
      </div>

      <div className="showcase__info">
        <p className="showcase__title" aria-live="polite">
          {slide.title}
        </p>
        <p className="showcase__copy">{slide.copy}</p>
        <div className="showcase__nav">
          <button onClick={() => go('prev')} aria-label="Previous game">
            <ArrowLeft size={26} strokeWidth={2.25} />
          </button>
          <button onClick={() => go('next')} aria-label="Next game">
            <ArrowRight size={26} strokeWidth={2.25} />
          </button>
        </div>
      </div>

      <Link to={`/play?activity=${slide.key}`} className="showcase__cta">
        Book it <ArrowRight strokeWidth={2.25} />
      </Link>
    </section>
  );
}
