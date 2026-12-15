import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

export default function FichaAnemiaGestantes({
  participantName,
  participantAge,
  onBack,
}: {
  participantName?: string;
  participantAge?: number | null;
  onBack: () => void;
}) {
  const [semanasGestacion, setSemanasGestacion] = useState('');
  const semanas = semanasGestacion === '' ? Number.NaN : Number(semanasGestacion);
  const trimestre =
    !Number.isFinite(semanas) || semanas < 0 || !Number.isInteger(semanas)
      ? ''
      : semanas <= 12
        ? 'Primer trimestre'
        : semanas < 25
          ? 'Segundo trimestre'
          : 'Tercer trimestre';

  return (
    <div className="py-6 w-full max-w-3xl">
      <div className="mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-1.5 -ml-3 rounded-lg text-sm font-medium text-[#000077] hover:bg-[#000077]/6 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a datos del participante</span>
        </button>
      </div>

      <section className="bg-white rounded-2xl border border-[#000077]/14 shadow-[0_8px_30px_-14px_rgba(0,0,119,0.12)] overflow-hidden">
        <div
          className="h-1.5 w-full bg-gradient-to-r from-white via-[#FFAD5F] to-[#FC7000]"
          aria-hidden="true"
        />
        <div className="px-6 sm:px-8 py-6 sm:py-8 border-b border-[#000077]/10 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wider uppercase bg-[#FC7000]/12 text-[#FC7000] border border-[#FC7000]/25">
              ETAPA: DETECTA
            </span>
            <h2 className="font-[Montserrat] text-lg sm:text-xl font-bold tracking-tight text-[#000077]">
              Ficha de anemia · Gestantes
            </h2>
          </div>
          {participantName && (
            <div className="text-sm text-[#000077] bg-[#000077]/[0.03] border border-[#000077]/10 rounded-lg px-3.5 py-2">
              <div className="font-semibold">{participantName}</div>
              {participantAge !== null && participantAge !== undefined && (
                <div className="text-xs text-[#4D4D51]/80">
                  {participantAge} {participantAge === 1 ? 'año' : 'años'}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="p-6 sm:p-8 space-y-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label
                htmlFor="semanas-gestacion"
                className="block text-sm font-semibold text-[#000077]"
              >
                1. Semanas de gestación
              </label>
              <input
                id="semanas-gestacion"
                name="semanas_gestacion"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={semanasGestacion}
                onChange={(event) => setSemanasGestacion(event.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
              />
            </div>
            <div className="space-y-2">
              <label
                htmlFor="trimestre-gestacion"
                className="block text-sm font-semibold text-[#000077]"
              >
                Trimestre
              </label>
              <input
                id="trimestre-gestacion"
                name="trimestre_gestacion"
                type="text"
                readOnly
                value={trimestre}
                placeholder="Se calcula automáticamente"
                className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
