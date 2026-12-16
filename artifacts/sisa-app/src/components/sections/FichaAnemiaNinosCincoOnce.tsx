import FichaAnemiaNinosTresACuatro from './FichaAnemiaNinosTresACuatro';

export default function FichaAnemiaNinosCincoOnce({
  participantName,
  participantAge,
  altitudeMsnm,
  onContinueAcompanaAnemia,
  onBack,
}: {
  participantName?: string;
  participantAge?: number | null;
  altitudeMsnm: number | null;
  onContinueAcompanaAnemia: () => void;
  onBack: () => void;
}) {
  return (
    <FichaAnemiaNinosTresACuatro
      participantName={participantName}
      participantAge={participantAge}
      altitudeMsnm={altitudeMsnm}
      onContinueAcompanaAnemia={onContinueAcompanaAnemia}
      onBack={onBack}
      ageBand="5-11"
    />
  );
}
