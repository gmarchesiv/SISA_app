import { useEffect, useState, type ComponentType } from 'react';
import {
  ArrowLeft,
  FileSignature,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  UserRound,
  Users,
} from 'lucide-react';
import {
  usePadronRecords,
  type ApoderadoRecord,
  type ParticipanteRecord,
} from '@/components/sections/PadronRecordsContext';

export type PadronItemId =
  | 'participante'
  | 'apoderado'
  | 'formulario_consentimiento';

export type PadronAction = 'crear' | 'editar' | 'eliminar';

export interface PadronSelection {
  itemId: PadronItemId;
  action?: PadronAction;
}

interface PadronButtonItem {
  id: PadronItemId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const PADRON_BUTTONS: PadronButtonItem[] = [
  { id: 'participante', label: 'Participante', icon: UserRound },
  { id: 'apoderado', label: 'Apoderado', icon: UserCheck },
  {
    id: 'formulario_consentimiento',
    label: 'Formulario de Consentimiento',
    icon: FileSignature,
  },
];

const ACTION_LABELS: Record<PadronAction, string> = {
  crear: 'Crear',
  editar: 'Editar',
  eliminar: 'Eliminar',
};

interface PadronViewProps {
  selection: PadronSelection | null;
  onSelect: (selection: PadronSelection | null) => void;
}

interface PhoneEditableRecord {
  id: string;
  nombre: string;
  dni: string;
  telefono: string;
  correo?: string;
}

function PhoneRecordsEditor({
  title,
  records,
  onSave,
  showId = false,
  isLoading = false,
  loadError = null,
  demoNotice = false,
}: {
  title: string;
  records: PhoneEditableRecord[];
  onSave: (id: string, telefono: string) => void | Promise<void>;
  showId?: boolean;
  isLoading?: boolean;
  loadError?: string | null;
  demoNotice?: boolean;
}) {
  const [draftPhones, setDraftPhones] = useState<Record<string, string>>(() =>
    Object.fromEntries(records.map((record) => [record.id, record.telefono])),
  );
  const [savingRecordId, setSavingRecordId] = useState<string | null>(null);
  const [savedRecordId, setSavedRecordId] = useState<string | null>(null);
  const [errorRecordId, setErrorRecordId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    setDraftPhones((current) => {
      const next = { ...current };
      for (const record of records) {
        if (!(record.id in next)) {
          next[record.id] = record.telefono;
        }
      }
      return next;
    });
  }, [records]);

  return (
    <div className="mt-6 space-y-4">
      <div>
        <h2 className="font-[Montserrat] text-base font-bold text-[#000077]">
          Teléfonos registrados
        </h2>
        <p className="mt-1 text-sm text-[#4D4D51]">
          Actualice el número de contacto de cada registro.
        </p>
      </div>
      {isLoading && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          Cargando registros...
        </p>
      )}
      {loadError && (
        <p className="rounded-xl border border-[#FC7000]/30 bg-white p-4 text-sm text-[#FC7000]" role="alert">
          No se pudieron cargar los registros: {loadError}
        </p>
      )}
      {records.map((record) => (
        <form
          key={record.id}
          onSubmit={async (event) => {
            event.preventDefault();
            const telefono = draftPhones[record.id] ?? '';
            if (!/^[0-9+() -]{0,20}$/.test(telefono)) {
              setErrorRecordId(record.id);
              setErrorMessage('Use solo números, espacios, paréntesis, + o guiones.');
              setSavedRecordId(null);
              return;
            }
            setSavingRecordId(record.id);
            setErrorRecordId(null);
            setSavedRecordId(null);
            try {
              await onSave(record.id, telefono.trim());
              setSavedRecordId(record.id);
            } catch (error) {
              setErrorRecordId(record.id);
              setErrorMessage(
                error instanceof Error ? error.message : 'No se pudo guardar el teléfono.',
              );
            } finally {
              setSavingRecordId(null);
            }
          }}
          className={`grid grid-cols-1 items-end gap-3 rounded-xl border border-[#000077]/12 bg-white p-4 ${
            showId
              ? 'sm:grid-cols-[4rem_minmax(0,1fr)_minmax(12rem,18rem)_auto]'
              : 'sm:grid-cols-[minmax(0,1fr)_minmax(12rem,18rem)_auto]'
          }`}
        >
          {showId && (
            <div>
              <p className="text-xs font-semibold text-[#4D4D51]">ID</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-[#000077]">
                {record.id}
              </p>
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#000077]">
              {record.nombre}
            </p>
            <p className="mt-0.5 text-xs text-[#4D4D51]">
              Nª Documento: {record.dni}
            </p>
            {record.correo && (
              <p className="mt-0.5 truncate text-xs text-[#4D4D51]">
                Correo: {record.correo}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor={`telefono-${title}-${record.id}`}
              className="block text-xs font-semibold text-[#4D4D51]"
            >
              Teléfono
            </label>
            <input
              id={`telefono-${title}-${record.id}`}
              data-testid={`input-telefono-${title}-${record.id}`}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={20}
              value={draftPhones[record.id] ?? ''}
              onChange={(event) => {
                setDraftPhones((current) => ({
                  ...current,
                  [record.id]: event.target.value,
                }));
                setSavedRecordId(null);
                setErrorRecordId(null);
              }}
              placeholder="Ingrese el teléfono"
              className="h-10 w-full rounded-lg border border-[#4D4D51]/25 px-3 text-sm text-[#000077] placeholder:text-[#4D4D51]/50 focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
            />
          </div>
          <button
            type="submit"
            disabled={savingRecordId === record.id}
            data-testid={`button-save-telefono-${title}-${record.id}`}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:opacity-60"
          >
            {savingRecordId === record.id ? 'Guardando...' : 'Guardar'}
          </button>
          {errorRecordId === record.id && (
            <p className="text-xs font-medium text-[#FC7000]" role="alert">
              {errorMessage}
            </p>
          )}
          {savedRecordId === record.id && (
            <p
              data-testid={`status-saved-telefono-${title}-${record.id}`}
              className="text-xs font-medium text-[#000077]"
              role="status"
            >
              Teléfono guardado.
            </p>
          )}
        </form>
      ))}
      {demoNotice && (
        <p className="text-xs text-[#4D4D51]">
          Los números se guardan en este navegador para esta demostración.
        </p>
      )}
    </div>
  );
}

export default function PadronView({ selection, onSelect }: PadronViewProps) {
  const {
    apoderados,
    apoderadosLoading,
    apoderadosError,
    participantes,
    updateApoderadoPhone,
    updateParticipantePhone,
  } = usePadronRecords();
  const currentItem = selection
    ? PADRON_BUTTONS.find((item) => item.id === selection.itemId) ?? null
    : null;

  if (currentItem && selection) {
    const ItemIcon = currentItem.icon;
    const actionLabel = selection.action
      ? ACTION_LABELS[selection.action]
      : null;

    return (
      <section
        aria-label={
          actionLabel
            ? `${currentItem.label} — ${actionLabel}`
            : currentItem.label
        }
        className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
      >
        <div className="pb-4 border-b border-[#000077]/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ItemIcon className="w-5 h-5 text-[#FC7000] shrink-0" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
              {currentItem.label}
              {actionLabel && (
                <span className="ml-2.5 text-sm sm:text-base font-semibold px-2.5 py-0.5 rounded-full bg-[#000077]/8 text-[#000077] align-middle">
                  {actionLabel}
                </span>
              )}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-[#000077] hover:bg-[#000077]/6 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Padrón</span>
          </button>
        </div>
        {selection.action === 'editar' &&
          selection.itemId === 'participante' && (
            <PhoneRecordsEditor
              title="participante"
              demoNotice
              records={participantes.map((record: ParticipanteRecord) => ({
                id: record.id,
                nombre: `${record.apellidos}, ${record.nombres}`,
                dni: record.dni,
                telefono: record.telefono,
              }))}
              onSave={updateParticipantePhone}
            />
          )}
        {selection.action === 'editar' &&
          selection.itemId === 'apoderado' && (
            <PhoneRecordsEditor
              title="apoderado"
              showId
              isLoading={apoderadosLoading}
              loadError={apoderadosError}
              records={apoderados.map((record: ApoderadoRecord) => ({
                id: record.id,
                nombre: `${record.apellidos}, ${record.nombres}`,
                dni: record.dni,
                telefono: record.telefono,
                correo: record.correo,
              }))}
              onSave={updateApoderadoPhone}
            />
          )}
        {selection.action !== 'editar' && <div className="flex-1" />}
      </section>
    );
  }

  return (
    <section
      aria-label="Padrón"
      className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
    >
      <div className="pb-4 border-b border-[#000077]/10 flex items-center gap-3">
        <Users className="w-5 h-5 text-[#FC7000] shrink-0" />
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
          Padrón
        </h1>
      </div>

      {/* Centered 3-button grid with small create / edit / delete icons */}
      <div className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-3xl grid grid-cols-1 sm:grid-cols-3 gap-6">
          {PADRON_BUTTONS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="group relative flex flex-col rounded-2xl bg-white border border-[#000077]/14 shadow-[0_6px_24px_-12px_rgba(0,0,119,0.14)] hover:border-[#1367FF] hover:shadow-[0_12px_32px_-12px_rgba(19,103,255,0.22)] transition-all overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1 bg-[#000077] group-hover:bg-[#FC7000] transition-colors"
                />

                {/* Main button area */}
                <button
                  type="button"
                  onClick={() => onSelect({ itemId: item.id })}
                  className="flex-1 flex flex-col items-center justify-center gap-4 px-6 pt-8 pb-6 text-center cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#000077]/6 group-hover:bg-[#000077] flex items-center justify-center transition-colors">
                    <Icon className="w-6 h-6 text-[#000077] group-hover:text-white transition-colors" />
                  </div>
                  <span className="font-[Montserrat] text-sm sm:text-base font-semibold text-[#000077] group-hover:text-[#1367FF] transition-colors leading-snug">
                    {item.label}
                  </span>
                </button>

                {/* Small Create / Edit / Delete action icons */}
                <div className="px-4 py-3 border-t border-[#000077]/10 bg-[#000077]/[0.02] flex items-center justify-center gap-2">
                  <button
                    type="button"
                    title="Crear"
                    aria-label={`Crear ${item.label}`}
                    onClick={() =>
                      onSelect({ itemId: item.id, action: 'crear' })
                    }
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#000077] bg-white border border-[#000077]/15 hover:bg-[#06CCCC] hover:border-[#06CCCC] hover:text-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    title="Editar"
                    aria-label={`Editar ${item.label}`}
                    onClick={() =>
                      onSelect({ itemId: item.id, action: 'editar' })
                    }
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#000077] bg-white border border-[#000077]/15 hover:bg-[#1367FF] hover:border-[#1367FF] hover:text-white transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Eliminar"
                    aria-label={`Eliminar ${item.label}`}
                    onClick={() =>
                      onSelect({ itemId: item.id, action: 'eliminar' })
                    }
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#4D4D51] bg-white border border-[#000077]/15 hover:bg-[#FC7000] hover:border-[#FC7000] hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
