import type { ReactNode } from 'react';

interface RetroWindowProps {
  title: string;
  tag?: string;
  invertedHeader?: boolean;
  children: ReactNode;
  className?: string;
}

export function RetroWindow({
  title,
  tag,
  invertedHeader = false,
  children,
  className = '',
}: RetroWindowProps) {
  return (
    <div
      className={`border-2 border-ink/80 bg-card retro-shadow overflow-hidden ${className}`}
    >
      <div
        className={`flex items-center justify-between border-b-2 border-ink/80 px-3.5 py-2 ${
          invertedHeader
            ? 'bg-ink text-paper'
            : 'bg-muted-paper text-ink'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5" aria-hidden="true">
            <span
              className={`h-2.5 w-2.5 border-[1.5px] ${
                invertedHeader
                  ? 'border-paper bg-paper/20'
                  : 'border-ink/80 bg-paper'
              }`}
            />
            <span
              className={`h-2.5 w-2.5 border-[1.5px] ${
                invertedHeader
                  ? 'border-paper bg-paper'
                  : 'border-ink/80 bg-ink/80'
              }`}
            />
          </span>
          <span className="font-display text-xs font-bold tracking-tight">
            {title}
          </span>
        </div>
        {tag ? (
          <span
            className={`border px-1.5 py-0.5 font-mono text-[11px] font-bold ${
              invertedHeader
                ? 'border-paper bg-paper text-ink-soft'
                : 'border-line bg-paper text-ink-soft'
            }`}
          >
            {tag}
          </span>
        ) : null}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

interface RetroCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function RetroCard({
  children,
  className = '',
  interactive = false,
}: RetroCardProps) {
  return (
    <div
      className={`border-2 border-ink/80 bg-card retro-shadow retro-transition transition-[transform,border-color,box-shadow] ${
        interactive
          ? 'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-ink hover:shadow-[5px_5px_0_0_#F4F4F5] active:translate-x-0 active:translate-y-0 active:scale-[0.99]'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface RetroBadgeProps {
  children: ReactNode;
  inverted?: boolean;
  className?: string;
}

export function RetroBadge({
  children,
  inverted = false,
  className = '',
}: RetroBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 border-[1.5px] px-2.5 py-0.5 font-mono text-xs font-bold ${
        inverted
          ? 'border-ink bg-ink text-paper'
          : 'border-line bg-muted-paper text-ink'
      } ${className}`}
    >
      {children}
    </span>
  );
}

interface RetroButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
  className?: string;
  external?: boolean;
  ariaLabel?: string;
}

const buttonVariantMap: Record<
  NonNullable<RetroButtonProps['variant']>,
  string
> = {
  primary: 'bg-ink text-paper border-ink hover:bg-[#D4D4D8]',
  secondary: 'bg-card text-ink border-ink/80 hover:bg-muted-paper hover:border-ink',
};

export function RetroButton({
  children,
  href,
  onClick,
  variant = 'primary',
  className = '',
  external = false,
  ariaLabel,
}: RetroButtonProps) {
  const baseClass = `inline-flex min-h-[40px] items-center justify-center gap-2 border-2 px-4 py-2 font-mono text-xs sm:text-sm font-bold retro-shadow-sm retro-transition transition-[transform,background-color,border-color,box-shadow] active:translate-x-[2px] active:translate-y-[2px] active:scale-[0.98] active:shadow-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${buttonVariantMap[variant]} ${className}`;

  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer noopener' : undefined}
        aria-label={ariaLabel}
        className={baseClass}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={baseClass}
    >
      {children}
    </button>
  );
}
