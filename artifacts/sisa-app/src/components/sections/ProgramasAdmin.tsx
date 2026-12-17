import { useListProgramas } from '@workspace/api-client-react';

interface ProgramasAdminProps {
  onCreateCampaign: () => void;
}

export default function ProgramasAdmin({
  onCreateCampaign,
}: ProgramasAdminProps) {
  const programasQuery = useListProgramas();
  const programas = programasQuery.data ?? [];

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[Montserrat] text-base font-bold text-[#000077]">
            Programas registrados
          </h2>
        </div>
        <button
          type="button"
          data-testid="button-create-campaign"
          onClick={onCreateCampaign}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF]"
        >
          Crear programa
        </button>
      </div>

      {programasQuery.isLoading && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          Cargando programas...
        </p>
      )}
      {programasQuery.isError && (
        <div className="rounded-xl border border-[#FC7000]/30 bg-white p-4">
          <p className="text-sm text-[#FC7000]" role="alert">
            No se pudieron cargar los programas: {programasQuery.error.message}
          </p>
          <button
            type="button"
            onClick={() => void programasQuery.refetch()}
            className="mt-3 text-sm font-semibold text-[#000077] underline"
          >
            Reintentar
          </button>
        </div>
      )}
      {programasQuery.isSuccess && programas.length === 0 && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          No hay programas registrados.
        </p>
      )}
      {programasQuery.isSuccess && programas.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[#000077]/12 bg-white">
          <table className="w-full min-w-[420px] border-collapse text-left text-sm">
            <thead className="bg-[#000077]/[0.04] text-[#000077]">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  ID
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Programa
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000077]/10">
              {programas.map((programa) => (
                <tr key={programa.id} className="text-[#4D4D51]">
                  <td className="px-4 py-3 font-mono text-[#000077]">
                    {programa.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#000077]">
                    {programa.programa}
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
