const BALLS = [
  { number: 1, color: '#ffc93c', size: 120, left: '62%', top: '8%' },
  { number: 3, color: '#ff5a1f', size: 86, left: '12%', top: '14%' },
  { number: 8, color: '#17201b', size: 150, left: '70%', top: '42%' },
  { number: 2, color: '#2f6fde', size: 70, left: '30%', top: '40%' },
  { number: 5, color: '#d6336c', size: 96, left: '8%', top: '58%' },
];

export default function AuthArt({ quote, cite }) {
  return (
    <aside className="auth__art">
      <div className="auth__balls" aria-hidden="true">
        {BALLS.map((ball) => (
          <span
            key={ball.number}
            className="auth__ball"
            style={{
              '--ball-size': `${ball.size}px`,
              left: ball.left,
              top: ball.top,
              background: ball.color,
              animationDelay: `${ball.number * -1.3}s`,
            }}
          >
            <span>{ball.number}</span>
          </span>
        ))}
      </div>
      <blockquote>{quote}</blockquote>
      <cite>{cite}</cite>
    </aside>
  );
}
