import { useState } from 'react';
import { useListEstablecimientos } from '@workspace/api-client-react';
import CierreFaseButton from './CierreFaseButton';

const SI_NO = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
] as const;

function SectionHeading({ id, children }: { id: string; children: string }) {
  return (
    <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
      <span className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0" aria-hidden="true" />
      <h3 id={id} className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]">
        {children}
      </h3>
    </div>
  );
}

export default function CierreDerivacion({
  onGoToGestionaAnemia,
}: {
  onGoToGestionaAnemia: () => void;
}) {
  const { data: establecimientos = [] } = useListEstablecimientos();
  const [consejeria, setConsejeria] = useState('');
  const [constancia, setConstancia] = useState('');
  const [derivacion, setDerivacion] = useState('');

  return (
    <>
      <section aria-labelledby="cierre-heading" className="space-y-5 pt-2">
        <SectionHeading id="cierre-heading">CIERRE</SectionHeading>
        <fieldset className="space-y-3">
          <legend className="text-sm sm:text-base font-semibold text-[#000077]">
            19. ¿Se brindó consejería sobre alimentación, suplementación e higiene?
          </legend>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {SI_NO.map((option) => (
              <label key={option.value} className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="radio"
                  name="consejeria"
                  value={option.value}
                  checked={consejeria === option.value}
                  onChange={() => setConsejeria(option.value)}
                  className="w-5 h-5 accent-[#FC7000]"
                />
                <span className="text-sm sm:text-base text-[#4D4D51]">{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-sm sm:text-base font-semibold text-[#000077]">
            20. ¿Se entregó la constancia con el resultado?
          </legend>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {SI_NO.map((option) => (
              <label key={option.value} className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="radio"
                  name="constancia"
                  value={option.value}
                  checked={constancia === option.value}
                  onChange={() => setConstancia(option.value)}
                  className="w-5 h-5 accent-[#FC7000]"
                />
                <span className="text-sm sm:text-base text-[#4D4D51]">{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section aria-labelledby="derivacion-heading" className="space-y-5 pt-2">
        <SectionHeading id="derivacion-heading">DERIVACIÓN</SectionHeading>
        <fieldset className="space-y-3">
          <legend className="text-sm sm:text-base font-semibold text-[#000077]">
            21. ¿Se derivó al adolescente a un establecimiento de salud?
          </legend>
          <div className="flex flex-col gap-3">
            {[
              { value: 'si', label: 'Sí' },
              { value: 'no', label: 'No' },
              { value: 'acompanamiento_sisa', label: 'Continúa el acompañamiento con SISA' },
            ].map((option) => (
              <label key={option.value} className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="radio"
                  name="derivacion"
                  value={option.value}
                  checked={derivacion === option.value}
                  onChange={() => setDerivacion(option.value)}
                  className="w-5 h-5 accent-[#FC7000]"
                />
                <span className="text-sm sm:text-base text-[#4D4D51]">{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {derivacion === 'si' && (
          <div className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="establecimiento-derivacion" className="block text-sm font-semibold text-[#000077]">
                22. Nombre del establecimiento de salud al que se derivó
              </label>
              <select
                id="establecimiento-derivacion"
                name="establecimiento_derivacion"
                defaultValue=""
                className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
              >
                <option value="" disabled>Seleccionar establecimiento...</option>
                {establecimientos.map((item) => (
                  <option key={item.id} value={item.establecimiento}>{item.establecimiento}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="responsable-establecimiento" className="block text-sm font-semibold text-[#000077]">
                23. Responsable del establecimiento de salud al que se derivó: apellidos, nombres y cargo
              </label>
              <input
                id="responsable-establecimiento"
                name="responsable_establecimiento"
                type="text"
                className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
              />
            </div>
            <p
              data-testid="status-adolescente-derivada-eess"
              role="status"
              className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
            >
              Paciente derivado a EESS
            </p>
          </div>
        )}
      </section>

      <section aria-labelledby="observaciones-heading" className="space-y-5 pt-2">
        <SectionHeading id="observaciones-heading">OBSERVACIONES</SectionHeading>
        <div className="space-y-2">
          <label htmlFor="observaciones" className="block text-sm font-semibold text-[#000077]">
            24. Observaciones
          </label>
          <textarea
            id="observaciones"
            name="observaciones"
            rows={4}
            className="w-full px-3.5 py-3 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] resize-y focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
          />
        </div>
      </section>
      <CierreFaseButton
        label="Continua a Fase Gestiona"
        onClose={onGoToGestionaAnemia}
      />
    </>
  );
}
