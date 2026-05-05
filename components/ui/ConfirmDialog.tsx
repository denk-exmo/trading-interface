'use client';
import { Drawer as Vaul } from 'vaul';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (b: boolean) => void;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open, onOpenChange, title, message, confirmLabel = 'Confirm',
  cancelLabel = 'Cancel', destructive, onConfirm,
}: ConfirmDialogProps) {
  return (
    <Vaul.Root open={open} onOpenChange={onOpenChange}>
      <Vaul.Portal>
        <Vaul.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Vaul.Content className="fixed bottom-0 left-0 right-0 z-[60] mx-auto max-w-sm rounded-t-2xl bg-surface px-4 pb-[calc(var(--safe-bottom)+1rem)] pt-4">
          <Vaul.Title className="text-base font-semibold">{title}</Vaul.Title>
          {message && <p className="mt-1 text-sm text-text-dim">{message}</p>}
          <div className="mt-4 flex gap-3">
            <button
              className="h-11 flex-1 rounded-lg bg-surface-2 text-sm"
              onClick={() => onOpenChange(false)}
            >
              {cancelLabel}
            </button>
            <button
              className={`h-11 flex-1 rounded-lg text-sm font-semibold ${destructive ? 'bg-bear text-white' : 'bg-accent text-black'}`}
              onClick={() => { onConfirm(); onOpenChange(false); }}
            >
              {confirmLabel}
            </button>
          </div>
        </Vaul.Content>
      </Vaul.Portal>
    </Vaul.Root>
  );
}
