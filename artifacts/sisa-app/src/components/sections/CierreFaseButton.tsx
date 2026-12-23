import { useState } from 'react';

export default function CierreFaseButton({
  label = 'Cierre de la Fase Detecta',
  onClose,
}: {
  label?: string;
  onClose?: () => void;
}) {
  const [closed, setClosed] = useState(false);

  return (
    <div className="space-y-3 pt-2">
      <button
        type="button"
        data-testid="button-close-detecta-phase"
        disabled={closed}
        onClick={() => {
          setClosed(true);
          onClose?.();
        }}
        className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#000077] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-default disabled:opacity-60"
      >
        {label}
      </button>
      {closed && (
        <p
          data-testid="status-detecta-phase-closed"
          role="status"
          className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
        >
          Fase Detecta cerrada
        </p>
      )}
    </div>
  );
}
