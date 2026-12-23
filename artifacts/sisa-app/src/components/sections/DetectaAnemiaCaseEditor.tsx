import { ArrowLeft } from 'lucide-react';
import type { Caso } from '@workspace/api-client-react';
import { useListUbigeoCatalogos } from '@workspace/api-client-react';
import CaseInfoBanner from '@/components/sections/CaseInfoBanner';
import FichaAnemiaAdolescentes from '@/components/sections/FichaAnemiaAdolescentes';
import FichaAnemiaGestantes from '@/components/sections/FichaAnemiaGestantes';
import FichaAnemiaMenoresUnAno from '@/components/sections/FichaAnemiaMenoresUnAno';
import FichaAnemiaNinosUnoADos from '@/components/sections/FichaAnemiaNinosUnoADos';
import FichaAnemiaNinosTresACuatro from '@/components/sections/FichaAnemiaNinosTresACuatro';
import FichaAnemiaNinosCincoOnce from '@/components/sections/FichaAnemiaNinosCincoOnce';
import { usePadronRecords } from '@/components/sections/usePadronRecords';

function FinDeFicha({ onBack }: { onBack: () => void }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#000077]/14 bg-white shadow-[0_8px_30px_-14px_rgba(0,0,119,0.12)]">
      <div
        className="h-1.5 w-full bg-gradient-to-r from-white via-[#FFAD5F] to-[#FC7000]"
        aria-hidden="true"
      />
      <div className="px-6 py-8 sm:px-8 sm:py-10">
        <h2 className="font-[Montserrat] text-lg font-bold tracking-tight text-[#000077] sm:text-xl">
          Fin de la ficha
        </h2>
        <p className="mt-3 text-sm text-[#4D4D51]" role="status">
          El rango de edad no está considerado dentro de los casos habilitados.
        </p>
        <button
          type="button"
          data-testid="button-back-from-unsupported-case"
          onClick={onBack}
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-[#000077] transition-colors hover:bg-[#000077]/[0.06]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver a buscar el caso
        </button>
      </div>
    </section>
  );
}

export default function DetectaAnemiaCaseEditor({
  caso,
  onBack,
  onContinueAcompanaAnemia,
  onGoToGestionaAnemia,
}: {
  caso: Caso;
  onBack: () => void;
  onContinueAcompanaAnemia: () => void;
  onGoToGestionaAnemia: () => void;
}) {
  const { participantes } = usePadronRecords();
  const ubigeoQuery = useListUbigeoCatalogos();
  const participantName =
    `${caso.nombresParticipante} ${caso.apellidosParticipante}`.trim();
  const participante = participantes.find(
    (item) => item.dni === caso.dniParticipante,
  );
  const altitudeFromParticipant =
    ubigeoQuery.data?.distritos.find(
      (item) => item.id === participante?.idDistrito4m,
    )?.altitudMsnm ?? null;
  const altitudeMsnm =
    caso.altitudResidenciaMsnm ?? altitudeFromParticipant;
  const age = caso.edad;
  const onBackToLookup = onBack;

  let ficha;
  if (caso.esGestante) {
    ficha = (
      <FichaAnemiaGestantes
        participantName={participantName}
        participantAge={age}
        altitudeMsnm={altitudeMsnm}
        numeroCaso={caso.numeroCaso}
        semanasGestacionInitial={caso.semanasGestacionDetecta}
        onContinueAcompanaAnemia={onContinueAcompanaAnemia}
        onGoToGestionaAnemia={onGoToGestionaAnemia}
        onBack={onBackToLookup}
        showSaveButton
      />
    );
  } else if (caso.esMenorUnAno || age === 0) {
    ficha = (
      <FichaAnemiaMenoresUnAno
        participantName={participantName}
        participantDateOfBirth={caso.fechaNacimiento}
        altitudeMsnm={altitudeMsnm}
        onContinueAcompanaAnemia={onContinueAcompanaAnemia}
        onGoToGestionaAnemia={onGoToGestionaAnemia}
        onBack={onBackToLookup}
        showSaveButton
      />
    );
  } else if (caso.esNinosUnoDos || age === 1 || age === 2) {
    ficha = (
      <FichaAnemiaNinosUnoADos
        participantName={participantName}
        participantAge={age}
        altitudeMsnm={altitudeMsnm}
        onContinueAcompanaAnemia={onContinueAcompanaAnemia}
        onGoToGestionaAnemia={onGoToGestionaAnemia}
        onBack={onBackToLookup}
        showSaveButton
      />
    );
  } else if (caso.esNinosTresCuatro || age === 3 || age === 4) {
    ficha = (
      <FichaAnemiaNinosTresACuatro
        participantName={participantName}
        participantAge={age}
        altitudeMsnm={altitudeMsnm}
        onContinueAcompanaAnemia={onContinueAcompanaAnemia}
        onGoToGestionaAnemia={onGoToGestionaAnemia}
        onBack={onBackToLookup}
        showSaveButton
      />
    );
  } else if (
    caso.esNinosCincoOnce ||
    (age >= 5 && age <= 11)
  ) {
    ficha = (
      <FichaAnemiaNinosCincoOnce
        participantName={participantName}
        participantAge={age}
        altitudeMsnm={altitudeMsnm}
        onContinueAcompanaAnemia={onContinueAcompanaAnemia}
        onGoToGestionaAnemia={onGoToGestionaAnemia}
        onBack={onBackToLookup}
        showSaveButton
      />
    );
  } else if (age >= 12 && age <= 17) {
    ficha = (
      <FichaAnemiaAdolescentes
        participantName={participantName}
        participantAge={age}
        altitudeMsnm={altitudeMsnm}
        onGoToGestionaAnemia={onGoToGestionaAnemia}
        onBack={onBackToLookup}
        showSaveButton
      />
    );
  } else {
    ficha = <FinDeFicha onBack={onBackToLookup} />;
  }

  return (
    <div className="w-full max-w-5xl py-6">
      <CaseInfoBanner
        caso={caso}
        description="La ficha se abre en blanco; las respuestas anteriores no se guardan todavía."
      />
      {ficha}
    </div>
  );
}
