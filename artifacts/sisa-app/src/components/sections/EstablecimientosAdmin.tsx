import { useListEstablecimientos } from '@workspace/api-client-react';

export default function EstablecimientosAdmin() {
  const establecimientosQuery = useListEstablecimientos();
  const establecimientos = establecimientosQuery.data ?? [];

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[Montserrat] text-base font-bold text-[#000077]">
            Establecimientos de salud registrados
          </h2>
        </div>
      </div>

      {establecimientosQuery.isLoading && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          Cargando establecimientos de salud...
        </p>
      )}
      {establecimientosQuery.isError && (
        <div className="rounded-xl border border-[#FC7000]/30 bg-white p-4">
          <p className="text-sm text-[#FC7000]" role="alert">
            No se pudieron cargar los establecimientos de salud:{' '}
            {establecimientosQuery.error.message}
          </p>
          <button
            type="button"
            onClick={() => void establecimientosQuery.refetch()}
            className="mt-3 text-sm font-semibold text-[#000077] underline"
          >
            Reintentar
          </button>
        </div>
      )}
      {establecimientosQuery.isSuccess && establecimientos.length === 0 && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          No hay establecimientos de salud registrados.
        </p>
      )}
      {establecimientosQuery.isSuccess && establecimientos.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[#000077]/12 bg-white">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead className="bg-[#000077]/[0.04] text-[#000077]">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  ID
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Establecimiento
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Departamento
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Provincia
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Distrito
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000077]/10">
              {establecimientos.map((item) => (
                <tr key={item.id} className="text-[#4D4D51]">
                  <td className="px-4 py-3 font-mono text-[#000077]">
                    {item.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#000077]">
                    {item.establecimiento}
                  </td>
                  <td className="px-4 py-3">{item.departamento}</td>
                  <td className="px-4 py-3">{item.provincia}</td>
                  <td className="px-4 py-3">{item.distrito}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
