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
          aria-label="Guardar cambios (disponible próximamente)"
          title="El guardado de respuestas estará disponible próximamente."
          disabled
          className="inline-flex min-h-10 cursor-not-allowed items-center gap-2 rounded-lg bg-[#000077] px-4 py-2 text-sm font-semibold text-white opacity-50"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          Guardar cambios
        </button>
      )}
    </div>
  );
}
