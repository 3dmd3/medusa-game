import React from 'react';

export interface GlassFrameProps {
  children: React.ReactNode;
  variant?: 'default' | 'strong' | 'subtle';
  withBrackets?: boolean;
  className?: string;
}

export const GlassFrame: React.FC<GlassFrameProps> = ({
  children,
  variant = 'default',
  withBrackets = false,
  className = '',
}) => {
  const surfaceClass =
    variant === 'strong'
      ? 'glass-panel-strong'
      : variant === 'subtle'
      ? 'glass-subtle'
      : 'glass-panel';

  return (
    <div className={`relative rounded-3xl ${surfaceClass} ${className}`}>
      {withBrackets && (
        <div aria-hidden="true" className="no-print pointer-events-none absolute inset-0">
          <span className="absolute -top-px -right-px h-4 w-4 rounded-tr-3xl border-t border-r border-[var(--accent-blue)]/55" />
          <span className="absolute -bottom-px -left-px h-4 w-4 rounded-bl-3xl border-b border-l border-[var(--accent-purple)]/55" />
        </div>
      )}
      {children}
    </div>
  );
};
