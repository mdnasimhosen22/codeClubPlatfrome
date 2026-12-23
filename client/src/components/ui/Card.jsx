/**
 * Simple card container with optional padding and hover.
 */
export default function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`card ${hover ? 'transition hover:shadow-elevated' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
