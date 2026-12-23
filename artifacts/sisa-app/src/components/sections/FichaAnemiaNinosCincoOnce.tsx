import FichaAnemiaNinosTresACuatro from './FichaAnemiaNinosTresACuatro';

export default function FichaAnemiaNinosCincoOnce({
  participantName,
  participantAge,
  altitudeMsnm,
  onContinueAcompanaAnemia,
  onGoToGestionaAnemia,
  onBack,
  showSaveButton = false,
}: {
  participantName?: string;
  participantAge?: number | null;
  altitudeMsnm: number | null;
  onContinueAcompanaAnemia: () => void;
  onGoToGestionaAnemia: () => void;
  onBack: () => void;
  showSaveButton?: boolean;
}) {
  return (
    <FichaAnemiaNinosTresACuatro
      participantName={participantName}
      participantAge={participantAge}
      altitudeMsnm={altitudeMsnm}
      onContinueAcompanaAnemia={onContinueAcompanaAnemia}
      onGoToGestionaAnemia={onGoToGestionaAnemia}
      onBack={onBack}
      showSaveButton={showSaveButton}
      ageBand="5-11"
    />
  );
}
