'use client';
import { Drawer as Vaul } from 'vaul';
import { cn } from './cn';

interface DrawerProps {
  open: boolean;
  onOpenChange: (b: boolean) => void;
  title?: string;
  children: React.ReactNode;
  snapPoints?: number[];
  rightAction?: React.ReactNode;
  onClose?: () => void;
}

export function Drawer({ open, onOpenChange, title, children, rightAction }: DrawerProps) {
  return (
    <Vaul.Root open={open} onOpenChange={onOpenChange}>
      <Vaul.Portal>
        <Vaul.Overlay className="fixed inset-0 z-40 bg-black/60" />
        <Vaul.Content className="fixed bottom-0 left-0 right-0 z-50 mt-24 flex max-h-[92vh] flex-col rounded-t-2xl bg-surface text-text outline-none">
          <Vaul.Title className="sr-only">{title ?? 'Sheet'}</Vaul.Title>
          <div className="mx-auto mt-2 h-1.5 w-12 flex-shrink-0 rounded-full bg-border" />
          {(title || rightAction) && (
            <div className="flex items-center justify-between px-4 pb-3 pt-3">
              <div className="text-base font-semibold">{title}</div>
              <div>{rightAction}</div>
            </div>
          )}
          <div className="flex-1 overflow-y-auto px-4 pb-[calc(var(--safe-bottom)+1rem)]">
            {children}
          </div>
        </Vaul.Content>
      </Vaul.Portal>
    </Vaul.Root>
  );
}

export function SheetSection({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('mb-5', className)}>
      {title && <h3 className="mb-2 text-xs uppercase tracking-wider text-text-dim">{title}</h3>}
      <div className="rounded-xl bg-surface-2/40">{children}</div>
    </section>
  );
}

export function SheetRow({ left, right, onClick }: { left: React.ReactNode; right?: React.ReactNode; onClick?: () => void }) {
  return (
    <div
      role={onClick ? 'button' : undefined}
      onClick={onClick}
      className="flex items-center justify-between border-b border-border/40 px-4 py-3 last:border-b-0"
    >
      <div className="text-sm">{left}</div>
      {right && <div className="text-sm text-text-dim">{right}</div>}
    </div>
  );
}
