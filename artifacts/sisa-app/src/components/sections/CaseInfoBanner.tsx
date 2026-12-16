import type { Caso } from '@workspace/api-client-react';

function formatFechaCreacionCaso(caso: Caso): string {
  if (!caso.createdAt) return 'Fecha de creación no disponible';

  const fecha = new Date(caso.createdAt);
  if (Number.isNaN(fecha.getTime())) return 'Fecha de creación no disponible';

  const fechaLocal = new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'long',
    timeZone: 'America/Lima',
  }).format(fecha);
  return `Caso creado el día ${fechaLocal}`;
}

export default function CaseInfoBanner({
  caso,
  description = 'Guarda este número para buscar el caso en Gestiona · Anemia.',
}: {
  caso: Caso;
  description?: string;
}) {
  return (
    <div
      data-testid={`case-info-${caso.numeroCaso}`}
      className="mb-4 rounded-xl border border-[#06CCCC]/35 bg-[#06CCCC]/[0.06] px-4 py-3"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-[#000077]/70">
        Número de caso generado
      </p>
      <p
        data-testid={`text-case-number-${caso.numeroCaso}`}
        className="mt-1 font-mono text-lg font-bold text-[#000077]"
      >
        {caso.numeroCaso}
      </p>
      <p
        data-testid={`text-case-created-at-${caso.numeroCaso}`}
        className="mt-1 text-sm text-[#4D4D51]"
      >
        {formatFechaCreacionCaso(caso)}
      </p>
      <p className="mt-1 text-sm text-[#4D4D51]">
        {description}
      </p>
    </div>
  );
}
