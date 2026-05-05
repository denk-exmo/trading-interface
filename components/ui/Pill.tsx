'use client';
import { cn } from './cn';

interface PillProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  variant?: 'default' | 'accent' | 'ghost';
}

export function Pill({ active, variant = 'default', className, children, ...rest }: PillProps) {
  return (
    <button
      {...rest}
      className={cn(
        'inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-medium transition-colors',
        variant === 'default' && (active ? 'bg-surface-2 text-text' : 'text-text-dim'),
        variant === 'accent' && (active ? 'bg-accent text-black' : 'text-text-dim'),
        variant === 'ghost' && 'text-text-dim hover:text-text',
        className,
      )}
    >
      {children}
    </button>
  );
}
