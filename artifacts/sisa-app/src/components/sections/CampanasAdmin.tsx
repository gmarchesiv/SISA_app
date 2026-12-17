import { useEffect, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { es } from 'date-fns/locale';
import { ArrowLeft, Calendar as CalendarIcon, ChevronDown, Plus } from 'lucide-react';
import {
  getListCampanasQueryKey,
  useCreateCampana,
  useListCampanas,
  useListProgramas,
} from '@workspace/api-client-react';
import { Calendar } from '@/components/ui/calendar';

interface CampanasAdminProps {
  initialMode?: 'list' | 'create';
  onModeConsumed?: () => void;
}

function formatIsoToDisplay(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

function formatDateToIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateToDisplay(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${day}-${month}-${year}`;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function CampanasAdmin({
  initialMode = 'list',
  onModeConsumed,
}: CampanasAdminProps) {
  const queryClient = useQueryClient();
  const campanasQuery = useListCampanas();
  const programasQuery = useListProgramas();
  const createCampana = useCreateCampana();

  const [mode, setMode] = useState<'list' | 'create'>(initialMode);
  const [idPrograma, setIdPrograma] = useState('');
  const [campanaNombre, setCampanaNombre] = useState('');
  const [fechaInicio, setFechaInicio] = useState<Date | undefined>(undefined);
  const [fechaFinal, setFechaFinal] = useState<Date | undefined>(undefined);
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (initialMode === 'create') {
      setMode('create');
      onModeConsumed?.();
    }
  }, [initialMode, onModeConsumed]);

  const campanas = campanasQuery.data ?? [];
  const programas = programasQuery.data ?? [];

  function openCreateView() {
    setIdPrograma('');
    setCampanaNombre('');
    setFechaInicio(undefined);
    setFechaFinal(undefined);
    setFormError('');
    setStatusMessage('');
    setMode('create');
  }

  function backToList() {
    setFormError('');
    setMode('list');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedPrograma = Number(idPrograma);
    const nombreLimpio = campanaNombre.trim();

    if (!parsedPrograma) {
      setFormError('Seleccione un programa.');
      return;
    }
    if (!nombreLimpio) {
      setFormError('Ingrese el nombre de la campaña.');
      return;
    }
    if (!fechaInicio) {
      setFormError('Seleccione la fecha de inicio en el calendario.');
      return;
    }
    if (!fechaFinal) {
      setFormError('Seleccione la fecha final en el calendario.');
      return;
    }

    const inicioIso = formatDateToIso(fechaInicio);
    const finalIso = formatDateToIso(fechaFinal);

    if (finalIso < inicioIso) {
      setFormError('La fecha final no puede ser anterior a la fecha de inicio.');
      return;
    }

    setFormError('');
    try {
      await createCampana.mutateAsync({
        data: {
          idPrograma: parsedPrograma,
          campana: nombreLimpio,
          fechaInicio: inicioIso,
          fechaFinal: finalIso,
        },
      });
      await queryClient.invalidateQueries({
        queryKey: getListCampanasQueryKey(),
      });
      setStatusMessage('Campaña creada.');
      setMode('list');
    } catch (error) {
      setFormError(getErrorMessage(error, 'No se pudo crear la campaña.'));
    }
  }

  if (mode === 'create') {
    return (
      <div className="mt-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-[Montserrat] text-lg font-bold text-[#000077]">
              Crear campaña
            </h2>
            <p className="mt-1 text-sm text-[#4D4D51]">
              Seleccione el programa, ingrese el nombre y elija las fechas en los calendarios.
            </p>
          </div>
          <button
            type="button"
            data-testid="button-back-to-campanas"
            onClick={backToList}
            disabled={createCampana.isPending}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] transition-colors hover:bg-[#000077]/5 disabled:opacity-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver a Campañas
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-[#000077]/12 bg-white p-6"
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="campana-programa"
                className="block text-sm font-semibold text-[#000077]"
              >
                Programa
              </label>
              <div className="relative">
                <select
                  id="campana-programa"
                  data-testid="select-campana-programa"
                  required
                  disabled={programasQuery.isLoading || programasQuery.isError}
                  value={idPrograma}
                  onChange={(event) => setIdPrograma(event.target.value)}
                  className="h-11 w-full appearance-none rounded-lg border border-[#4D4D51]/25 bg-white pl-3.5 pr-9 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20 disabled:cursor-not-allowed disabled:bg-[#000077]/[0.03]"
                >
                  <option value="">
                    {programasQuery.isLoading
                      ? 'Cargando programas...'
                      : 'Seleccionar programa...'}
                  </option>
                  {programas.map((programa) => (
                    <option key={programa.id} value={programa.id}>
                      {programa.programa}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4D4D51]/70"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="campana-nombre"
                className="block text-sm font-semibold text-[#000077]"
              >
                Campaña
              </label>
              <input
                id="campana-nombre"
                data-testid="input-campana-nombre"
                type="text"
                required
                maxLength={200}
                placeholder="Ej. Plan Piloto"
                value={campanaNombre}
                onChange={(event) => setCampanaNombre(event.target.value)}
                className="h-11 w-full rounded-lg border border-[#4D4D51]/25 px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div
              data-testid="calendar-fecha-inicio"
              className="flex flex-col items-center rounded-xl border border-[#000077]/12 bg-[#000077]/[0.015] p-4"
            >
              <div className="mb-3 flex w-full items-center justify-between border-b border-[#000077]/10 pb-2.5">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#000077]">
                  <CalendarIcon className="h-4 w-4 text-[#FC7000]" aria-hidden="true" />
                  Fecha de inicio
                </span>
                <span
                  data-testid="selected-fecha-inicio"
                  className="font-mono text-xs font-semibold text-[#1367FF]"
                >
                  {fechaInicio ? formatDateToDisplay(fechaInicio) : 'Sin seleccionar'}
                </span>
              </div>
              <Calendar
                mode="single"
                locale={es}
                selected={fechaInicio}
                onSelect={setFechaInicio}
                className="rounded-lg bg-white border border-[#000077]/10"
              />
            </div>

            <div
              data-testid="calendar-fecha-final"
              className="flex flex-col items-center rounded-xl border border-[#000077]/12 bg-[#000077]/[0.015] p-4"
            >
              <div className="mb-3 flex w-full items-center justify-between border-b border-[#000077]/10 pb-2.5">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#000077]">
                  <CalendarIcon className="h-4 w-4 text-[#FC7000]" aria-hidden="true" />
                  Fecha final
                </span>
                <span
                  data-testid="selected-fecha-final"
                  className="font-mono text-xs font-semibold text-[#1367FF]"
                >
                  {fechaFinal ? formatDateToDisplay(fechaFinal) : 'Sin seleccionar'}
                </span>
              </div>
              <Calendar
                mode="single"
                locale={es}
                selected={fechaFinal}
                onSelect={setFechaFinal}
                disabled={fechaInicio ? { before: fechaInicio } : undefined}
                className="rounded-lg bg-white border border-[#000077]/10"
              />
            </div>
          </div>

          {formError && (
            <p className="text-sm font-medium text-[#FC7000]" role="alert">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={backToList}
              disabled={createCampana.isPending}
              className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] transition-colors hover:bg-[#000077]/5 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              data-testid="button-save-campana"
              disabled={createCampana.isPending}
              className="h-10 rounded-lg bg-[#000077] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-wait disabled:opacity-60"
            >
              {createCampana.isPending ? 'Guardando...' : 'Guardar campaña'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[Montserrat] text-base font-bold text-[#000077]">
            Campañas registradas
          </h2>
        </div>
        <button
          type="button"
          data-testid="button-create-campaign-page"
          onClick={openCreateView}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Crear campaña
        </button>
      </div>

      {statusMessage && (
        <p className="text-sm font-medium text-[#000077]" role="status">
          {statusMessage}
        </p>
      )}

      {campanasQuery.isLoading && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          Cargando campañas...
        </p>
      )}
      {campanasQuery.isError && (
        <div className="rounded-xl border border-[#FC7000]/30 bg-white p-4">
          <p className="text-sm text-[#FC7000]" role="alert">
            No se pudieron cargar las campañas: {campanasQuery.error.message}
          </p>
          <button
            type="button"
            onClick={() => void campanasQuery.refetch()}
            className="mt-3 text-sm font-semibold text-[#000077] underline"
          >
            Reintentar
          </button>
        </div>
      )}
      {campanasQuery.isSuccess && campanas.length === 0 && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          No hay campañas registradas.
        </p>
      )}
      {campanasQuery.isSuccess && campanas.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[#000077]/12 bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="bg-[#000077]/[0.04] text-[#000077]">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  ID
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Programa
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Campaña
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Fecha Inicio
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Fecha Final
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000077]/10">
              {campanas.map((item) => (
                <tr key={item.id} className="text-[#4D4D51]">
                  <td className="px-4 py-3 font-mono text-[#000077]">
                    {item.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#000077]">
                    {item.programa}
                  </td>
                  <td className="px-4 py-3">{item.campana}</td>
                  <td className="px-4 py-3 font-mono">
                    {formatIsoToDisplay(item.fechaInicio)}
                  </td>
                  <td className="px-4 py-3 font-mono">
                    {formatIsoToDisplay(item.fechaFinal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
