import { useState } from 'react';
import { useListEstablecimientos } from '@workspace/api-client-react';
import CierreFaseButton from './CierreFaseButton';

const RESPUESTAS_SI_NO = [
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

export default function CierreDerivacionGestantes({
  onContinueAcompanaAnemia,
  onGoToGestionaAnemia,
}: {
  onContinueAcompanaAnemia: () => void;
  onGoToGestionaAnemia: () => void;
}) {
  const { data: establecimientos = [] } = useListEstablecimientos();
  const [consejeria, setConsejeria] = useState('');
  const [constancia, setConstancia] = useState('');
  const [derivacion, setDerivacion] = useState('');
  const [observaciones, setObservaciones] = useState('');

  return (
    <>
      <section aria-labelledby="cierre-gestantes-heading" className="space-y-5 pt-2">
        <SectionHeading id="cierre-gestantes-heading">CIERRE</SectionHeading>
        <PreguntaSiNo
          name="consejeria-gestantes"
          numero={21}
          pregunta="¿Se brindó consejería sobre alimentación, suplementación e higiene?"
          valor={consejeria}
          onChange={setConsejeria}
        />
        <PreguntaSiNo
          name="constancia-gestantes"
          numero={22}
          pregunta="¿Se entregó la constancia con el resultado?"
          valor={constancia}
          onChange={setConstancia}
        />
      </section>

      <section aria-labelledby="derivacion-gestantes-heading" className="space-y-5 pt-2">
        <SectionHeading id="derivacion-gestantes-heading">DERIVACIÓN</SectionHeading>
        <fieldset className="space-y-3">
          <legend className="text-sm sm:text-base font-semibold text-[#000077]">
            23. ¿Se derivó a la gestante a un establecimiento de salud?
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
                  name="derivacion-gestantes"
                  value={option.value}
                  checked={derivacion === option.value}
                  onChange={() => {
                    setDerivacion(option.value);
                    if (option.value === 'acompanamiento_sisa') {
                      onContinueAcompanaAnemia();
                    }
                  }}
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
              <label htmlFor="establecimiento-derivacion-gestantes" className="block text-sm font-semibold text-[#000077]">
                24. Nombre del establecimiento de salud al que se derivó
              </label>
              <select
                id="establecimiento-derivacion-gestantes"
                name="establecimiento_derivacion_gestantes"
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
              <label htmlFor="responsable-establecimiento-gestantes" className="block text-sm font-semibold text-[#000077]">
                25. Responsable del establecimiento de salud al que se derivó: apellidos, nombres y cargo
              </label>
              <input
                id="responsable-establecimiento-gestantes"
                name="responsable_establecimiento_gestantes"
                type="text"
                className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
              />
            </div>
            <p
              data-testid="status-gestante-derivada-eess"
              role="status"
              className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
            >
              Paciente derivado a EESS
            </p>
          </div>
        )}
      </section>

      <section aria-labelledby="observaciones-gestantes-heading" className="space-y-5 pt-2">
        <SectionHeading id="observaciones-gestantes-heading">OBSERVACIONES</SectionHeading>
        <div className="space-y-2">
          <label htmlFor="observaciones-gestantes" className="block text-sm font-semibold text-[#000077]">
            26. Observaciones
          </label>
          <textarea
            id="observaciones-gestantes"
            name="observaciones_gestantes"
            rows={4}
            value={observaciones}
            onChange={(event) => setObservaciones(event.target.value)}
            className="w-full px-3.5 py-3 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] resize-y focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
          />
          {derivacion === 'no' && observaciones.trim() !== '' && (
            <p className="text-sm font-semibold text-[#000077]" role="status">
              Caso cerrado
            </p>
          )}
        </div>
      </section>
      <CierreFaseButton
        label="Continua a Fase Gestiona"
        onClose={onGoToGestionaAnemia}
      />
    </>
  );
}

function PreguntaSiNo({
  name,
  numero,
  pregunta,
  valor,
  onChange,
}: {
  name: string;
  numero: number;
  pregunta: string;
  valor: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm sm:text-base font-semibold text-[#000077]">
        {numero}. {pregunta}
      </legend>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {RESPUESTAS_SI_NO.map((option) => (
          <label key={option.value} className="inline-flex items-center gap-2.5 cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={valor === option.value}
              onChange={() => onChange(option.value)}
              className="w-5 h-5 accent-[#FC7000]"
            />
            <span className="text-sm sm:text-base text-[#4D4D51]">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
