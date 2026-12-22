import { useState, type ComponentType } from 'react';
import {
  getListCampanasQueryKey,
  getListClientesQueryKey,
  getListProgramasQueryKey,
  getListUnidadesQueryKey,
  useListCampanas,
  useListClientes,
  useListProgramas,
  useListUnidades,
} from '@workspace/api-client-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft,
  ClipboardCheck,
  HeartHandshake,
} from 'lucide-react';

export type CierreSubSectionId = 'gestiona' | 'acompana';

interface CierreSubSectionItem {
  id: CierreSubSectionId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const CIERRE_SUBSECTIONS: CierreSubSectionItem[] = [
  { id: 'gestiona', label: 'Gestiona', icon: ClipboardCheck },
  { id: 'acompana', label: 'Acompaña', icon: HeartHandshake },
];

const CIERRE_GESTIONA_COLUMNAS = [
  'Nº Caso',
  'Nombres',
  'Apellidos',
  'Edad',
  'Motivo',
  'Responsable SISA',
] as const;

interface CierreViewProps {
  activeSubSection: CierreSubSectionId | null;
  onSelectSubSection: (id: CierreSubSectionId | null) => void;
}

interface DropdownOption {
  id: number;
  label: string;
}

interface DataDropdownProps {
  label: string;
  placeholder: string;
  accent: 'blue' | 'aqua';
  value: string;
  options: DropdownOption[];
  isLoading: boolean;
  isError: boolean;
  testId: string;
  onValueChange: (value: string) => void;
}

function DataDropdown({
  label,
  placeholder,
  accent,
  value,
  options,
  isLoading,
  isError,
  testId,
  onValueChange,
}: DataDropdownProps) {
  const selectId = `cierre-${testId}`;
  const accentClass =
    accent === 'blue'
      ? 'border-[#1367FF]/35'
      : 'border-[#06CCCC]/45';
  return (
    <div className="space-y-2">
      <label
        htmlFor={selectId}
        className="text-sm font-medium text-[#000077]"
      >
        {label}
      </label>
      <Select
        value={value}
        onValueChange={onValueChange}
        disabled={isLoading || isError || options.length === 0}
      >
        <SelectTrigger
          id={selectId}
          className={`h-11 bg-white text-[#000077] ${accentClass}`}
          data-testid={`select-${testId}`}
        >
          <SelectValue
            placeholder={
              isLoading ? `Cargando ${label.toLowerCase()}...` : placeholder
            }
          />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.id} value={String(option.id)}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isError ? (
        <p
          className="text-sm text-red-700"
          data-testid={`error-${testId}`}
          role="status"
        >
          No se pudieron cargar {label.toLowerCase()}.
        </p>
      ) : null}
      {!isLoading && !isError && options.length === 0 ? (
        <p className="text-sm text-[#4D4D51]" data-testid={`empty-${testId}`}>
          No hay registros disponibles.
        </p>
      ) : null}
    </div>
  );
}

export default function CierreView({
  activeSubSection,
  onSelectSubSection,
}: CierreViewProps) {
  const isCierreSubSectionActive = activeSubSection !== null;
  const clientesQuery = useListClientes({
    query: {
      enabled: isCierreSubSectionActive,
      queryKey: getListClientesQueryKey(),
    },
  });
  const unidadesQuery = useListUnidades({
    query: {
      enabled: isCierreSubSectionActive,
      queryKey: getListUnidadesQueryKey(),
    },
  });
  const programasQuery = useListProgramas({
    query: {
      enabled: isCierreSubSectionActive,
      queryKey: getListProgramasQueryKey(),
    },
  });
  const campanasQuery = useListCampanas({
    query: {
      enabled: isCierreSubSectionActive,
      queryKey: getListCampanasQueryKey(),
    },
  });
  const [selectedClienteId, setSelectedClienteId] = useState('');
  const [selectedUnidadId, setSelectedUnidadId] = useState('');
  const [selectedProgramaId, setSelectedProgramaId] = useState('');
  const [selectedCampanaId, setSelectedCampanaId] = useState('');
  const currentSubItem =
    CIERRE_SUBSECTIONS.find((item) => item.id === activeSubSection) ?? null;

  if (currentSubItem) {
    const SubIcon = currentSubItem.icon;
    const accentClass =
      currentSubItem.id === 'gestiona' ? 'bg-[#1367FF]' : 'bg-[#06CCCC]';
    const iconClass =
      currentSubItem.id === 'gestiona'
        ? 'text-[#1367FF]'
        : 'text-[#06CCCC]';
    return (
      <section
        aria-label={`Cierre ${currentSubItem.label}`}
        className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
      >
        <div className="pb-4 border-b border-[#000077]/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SubIcon className={`w-5 h-5 shrink-0 ${iconClass}`} />
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
                {currentSubItem.label}
              </h1>
              <span
                aria-hidden="true"
                className={`mt-1 block h-1 w-12 rounded-full ${accentClass}`}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectSubSection(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-[#000077] hover:bg-[#000077]/6 transition-colors cursor-pointer"
            data-testid="button-volver-cierre"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Cierre</span>
          </button>
        </div>
        {currentSubItem.id === 'gestiona' ||
        currentSubItem.id === 'acompana' ? (
          <div className="flex-1 py-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DataDropdown
                label="Clientes"
                placeholder="Seleccione un cliente"
                accent={currentSubItem.id === 'gestiona' ? 'blue' : 'aqua'}
                value={selectedClienteId}
                options={(clientesQuery.data ?? []).map((cliente) => ({
                  id: cliente.id,
                  label: cliente.razonSocial,
                }))}
                isLoading={clientesQuery.isLoading}
                isError={clientesQuery.isError}
                testId={`${currentSubItem.id}-clientes`}
                onValueChange={setSelectedClienteId}
              />
              <DataDropdown
                label="Unidades de Negocio"
                placeholder="Seleccione una unidad"
                accent={currentSubItem.id === 'gestiona' ? 'blue' : 'aqua'}
                value={selectedUnidadId}
                options={(unidadesQuery.data ?? []).map((unidad) => ({
                  id: unidad.id,
                  label: unidad.unidad,
                }))}
                isLoading={unidadesQuery.isLoading}
                isError={unidadesQuery.isError}
                testId={`${currentSubItem.id}-unidades-negocio`}
                onValueChange={setSelectedUnidadId}
              />
              <DataDropdown
                label="Programas"
                placeholder="Seleccione un programa"
                accent={currentSubItem.id === 'gestiona' ? 'blue' : 'aqua'}
                value={selectedProgramaId}
                options={(programasQuery.data ?? []).map((programa) => ({
                  id: programa.id,
                  label: programa.programa,
                }))}
                isLoading={programasQuery.isLoading}
                isError={programasQuery.isError}
                testId={`${currentSubItem.id}-programas`}
                onValueChange={setSelectedProgramaId}
              />
              <DataDropdown
                label="Campañas"
                placeholder="Seleccione una campaña"
                accent={currentSubItem.id === 'gestiona' ? 'blue' : 'aqua'}
                value={selectedCampanaId}
                options={(campanasQuery.data ?? []).map((campana) => ({
                  id: campana.id,
                  label: campana.campana,
                }))}
                isLoading={campanasQuery.isLoading}
                isError={campanasQuery.isError}
                testId={`${currentSubItem.id}-campanas`}
                onValueChange={setSelectedCampanaId}
              />
            </div>
            <div className="mt-8 overflow-x-auto rounded-xl border border-[#000077]/15 bg-white shadow-sm">
              <table
                className="w-full min-w-[760px] border-collapse text-left text-sm"
                aria-label={`Casos de Cierre ${currentSubItem.label}`}
                data-testid={`table-cierre-${currentSubItem.id}-casos`}
              >
                <thead className="bg-[#000077]/5 text-[#000077]">
                  <tr>
                    {CIERRE_GESTIONA_COLUMNAS.map((columna) => (
                      <th
                        key={columna}
                        scope="col"
                        className="whitespace-nowrap px-4 py-3 font-semibold sm:px-5"
                      >
                        {columna}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr
                    aria-label="Fila vacía"
                    className="h-14 border-t border-[#000077]/10"
                    data-testid={`row-vacia-cierre-${currentSubItem.id}`}
                  >
                    {CIERRE_GESTIONA_COLUMNAS.map((columna) => (
                      <td
                        key={columna}
                        className="px-4 py-3 sm:px-5"
                        aria-label={`${columna}: vacío`}
                      />
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="flex-1" />
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Cierre"
      className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
    >
      <div className="pb-4 border-b border-[#000077]/10 flex items-center gap-3">
        <ClipboardCheck className="w-5 h-5 text-[#FC7000] shrink-0" />
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
          Cierre
        </h1>
      </div>

      <div className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-2xl flex flex-wrap items-stretch justify-center gap-5">
          {CIERRE_SUBSECTIONS.map((item) => {
            const Icon = item.icon;
            const isGestiona = item.id === 'gestiona';
            const cardClasses = isGestiona
              ? {
                  border: 'hover:border-[#1367FF]',
                  shadow:
                    'hover:shadow-[0_12px_32px_-12px_rgba(19,103,255,0.28)]',
                  bar: 'bg-[#1367FF]',
                  iconBox:
                    'bg-[#1367FF]/10 border-[#1367FF]/25 group-hover:bg-[#1367FF] group-hover:border-[#1367FF]',
                  icon: 'text-[#1367FF] group-hover:text-white',
                  label: 'group-hover:text-[#1367FF]',
                }
              : {
                  border: 'hover:border-[#06CCCC]',
                  shadow:
                    'hover:shadow-[0_12px_32px_-12px_rgba(6,204,204,0.28)]',
                  bar: 'bg-[#06CCCC]',
                  iconBox:
                    'bg-[#06CCCC]/10 border-[#06CCCC]/30 group-hover:bg-[#06CCCC] group-hover:border-[#06CCCC]',
                  icon: 'text-[#06CCCC] group-hover:text-[#000077]',
                  label: 'group-hover:text-[#000077]',
                };
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSubSection(item.id)}
                className={`group relative w-full sm:w-[calc(50%-0.625rem)] flex flex-col items-center justify-center gap-4 px-6 py-8 rounded-2xl bg-white border-2 border-[#000077]/20 shadow-[0_6px_24px_-12px_rgba(0,0,119,0.18)] ${cardClasses.border} ${cardClasses.shadow} hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer text-center overflow-hidden`}
                data-testid={`button-cierre-${item.id}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-0 left-0 right-0 h-1 ${cardClasses.bar} transition-colors`}
                />
                <div
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors ${cardClasses.iconBox}`}
                >
                  <Icon
                    className={`w-6 h-6 transition-colors ${cardClasses.icon}`}
                  />
                </div>
                <span
                  className={`font-[Montserrat] text-sm sm:text-base font-semibold text-[#000077] ${cardClasses.label} transition-colors leading-snug`}
                >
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
