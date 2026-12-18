import { ArrowLeft, Save } from 'lucide-react';

export default function DetectaFichaHeaderActions({
  onBack,
  showSaveButton = false,
}: {
  onBack: () => void;
  showSaveButton?: boolean;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 px-3 py-1.5 -ml-3 rounded-lg text-sm font-medium text-[#000077] hover:bg-[#000077]/6 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver a datos del participante</span>
      </button>
      {showSaveButton && (
        <button
          type="button"
          data-testid="button-save-detecta-anemia"
          aria-label="Guardar (disponible próximamente)"
          title="El guardado de respuestas estará disponible próximamente."
          disabled
          className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-[#000077]/15 bg-[#000077]/[0.04] px-4 py-2 text-sm font-semibold text-[#000077]/45"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          Guardar
        </button>
      )}
    </div>
  );
}
