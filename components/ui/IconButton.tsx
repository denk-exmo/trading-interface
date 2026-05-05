'use client';
import { cn } from './cn';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export function IconButton({ active, className, children, ...rest }: IconButtonProps) {
  return (
    <button
      {...rest}
      className={cn(
        'inline-flex h-8 w-8 items-center justify-center rounded-md text-text-dim transition-colors',
        active && 'bg-surface-2 text-text',
        !active && 'hover:text-text',
        className,
      )}
    >
      {children}
    </button>
  );
}
