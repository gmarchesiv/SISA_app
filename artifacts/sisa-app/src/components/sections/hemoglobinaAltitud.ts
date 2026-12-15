export function getAjusteHemoglobinaPorAltitud(
  altitudMsnm: number | null,
): number | null {
  if (altitudMsnm === null || !Number.isFinite(altitudMsnm) || altitudMsnm < 0) {
    return null;
  }

  if (altitudMsnm < 500) return 0;
  if (altitudMsnm < 1000) return 0.4;
  if (altitudMsnm < 1500) return 0.8;
  if (altitudMsnm < 2000) return 1.1;
  if (altitudMsnm < 2500) return 1.4;
  if (altitudMsnm < 3000) return 1.8;
  if (altitudMsnm < 3500) return 2.1;
  if (altitudMsnm < 4000) return 2.5;
  if (altitudMsnm < 4500) return 2.9;
  if (altitudMsnm < 5000) return 3.3;
  return null;
}

export function calcularHemoglobinaAjustada(
  hemoglobinaObservada: number,
  altitudMsnm: number | null,
): number | null {
  if (!Number.isFinite(hemoglobinaObservada)) return null;
  const ajuste = getAjusteHemoglobinaPorAltitud(altitudMsnm);
  return ajuste === null ? null : hemoglobinaObservada - ajuste;
}

export function mensajeAjusteAltitudNoDisponible(
  altitudMsnm: number | null,
): string {
  if (altitudMsnm === null || !Number.isFinite(altitudMsnm)) {
    return 'Complete la altitud de residencia de los últimos 4 meses para calcular el ajuste.';
  }
  if (altitudMsnm < 0) return 'La altitud registrada no es válida.';
  return 'La tabla no define un ajuste para altitudes de 5 000 msnm o más.';
}
