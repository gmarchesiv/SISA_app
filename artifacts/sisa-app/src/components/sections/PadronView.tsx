import type { ComponentType } from 'react';
import { ArrowLeft, UserCheck, UserRound, Users } from 'lucide-react';
import ApoderadosAdmin from '@/components/sections/ApoderadosAdmin';

export type PadronItemId = 'participante' | 'apoderado';

export interface PadronSelection {
  itemId: PadronItemId;
}

interface PadronButtonItem {
  id: PadronItemId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const PADRON_BUTTONS: PadronButtonItem[] = [
  { id: 'participante', label: 'Participante', icon: UserRound },
  { id: 'apoderado', label: 'Apoderado', icon: UserCheck },
];

interface PadronViewProps {
  selection: PadronSelection | null;
  onSelect: (selection: PadronSelection | null) => void;
}

export default function PadronView({ selection, onSelect }: PadronViewProps) {
  const currentItem = selection
    ? PADRON_BUTTONS.find((item) => item.id === selection.itemId) ?? null
    : null;

  if (currentItem) {
    const ItemIcon = currentItem.icon;

    return (
      <section
        aria-label={currentItem.label}
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#000077]/10 pb-4">
          <div className="flex items-center gap-3">
            <ItemIcon className="h-5 w-5 shrink-0 text-[#FC7000]" />
            <h1 className="text-xl font-bold tracking-tight text-[#000077] sm:text-2xl">
              {currentItem.label}
            </h1>
          </div>
          <button
            type="button"
            data-testid="button-back-to-padron"
            onClick={() => onSelect(null)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-[#000077] transition-colors hover:bg-[#000077]/6"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver a Padrón</span>
          </button>
        </div>
        {currentItem.id === 'apoderado' ? (
          <ApoderadosAdmin />
        ) : (
          <div
            aria-label={`${currentItem.label} en preparación`}
            className="min-h-[50vh] flex-1"
            data-testid={`padron-blank-${currentItem.id}`}
          />
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Padrón"
      className="mx-auto flex w-full max-w-5xl flex-1 flex-col"
    >
      <div className="flex items-center gap-3 border-b border-[#000077]/10 pb-4">
        <Users className="h-5 w-5 shrink-0 text-[#FC7000]" aria-hidden="true" />
        <h1 className="text-xl font-bold tracking-tight text-[#000077] sm:text-2xl">
          Padrón
        </h1>
      </div>

      <div className="flex flex-1 items-center justify-center py-8">
        <div className="grid w-full max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2">
          {PADRON_BUTTONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`padron-item-${item.id}`}
                onClick={() => onSelect({ itemId: item.id })}
                className="group relative flex min-h-52 w-full cursor-pointer flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl border border-[#000077]/14 bg-white p-8 text-center shadow-[0_6px_24px_-12px_rgba(0,0,119,0.14)] transition-all hover:border-[#1367FF] hover:shadow-[0_12px_32px_-12px_rgba(19,103,255,0.22)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 top-0 h-1 bg-[#000077] transition-colors group-hover:bg-[#FC7000]"
                />
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#000077]/6 transition-colors group-hover:bg-[#000077]">
                  <Icon
                    className="h-6 w-6 text-[#000077] transition-colors group-hover:text-white"
                    aria-hidden="true"
                  />
                </span>
                <span className="font-[Montserrat] text-sm font-semibold leading-snug text-[#000077] transition-colors group-hover:text-[#1367FF] sm:text-base">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
