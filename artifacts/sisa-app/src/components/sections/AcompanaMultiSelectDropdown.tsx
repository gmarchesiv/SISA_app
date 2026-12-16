export interface AcompanaMultiSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface AcompanaMultiSelectDropdownProps {
  ariaLabel: string;
  testIdPrefix: string;
  options: readonly AcompanaMultiSelectOption[];
  selectedValues: string[];
  onToggle: (value: string) => void;
}

export default function AcompanaMultiSelectDropdown({
  ariaLabel,
  testIdPrefix,
  options,
  selectedValues,
  onToggle,
}: AcompanaMultiSelectDropdownProps) {
  const selectedLabels = options
    .filter((option) => selectedValues.includes(option.value))
    .map((option) => option.label);

  return (
    <details className="w-full max-w-md rounded-lg border border-[#4D4D51]/25 bg-white">
      <summary
        aria-label={ariaLabel}
        className="cursor-pointer break-words px-3.5 py-3 text-sm text-[#000077]"
      >
        {selectedLabels.length > 0
          ? selectedLabels.join(', ')
          : 'Seleccionar una o más opciones'}
      </summary>
      <div className="space-y-3 border-t border-[#000077]/10 px-3.5 py-3">
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex items-center gap-2 text-sm ${
              option.disabled
                ? 'cursor-not-allowed text-[#4D4D51]/55'
                : 'cursor-pointer text-[#4D4D51]'
            }`}
          >
            <input
              type="checkbox"
              value={option.value}
              checked={selectedValues.includes(option.value)}
              disabled={option.disabled}
              data-testid={`${testIdPrefix}-${option.value}`}
              onChange={() => onToggle(option.value)}
              className="accent-[#000077]"
            />
            {option.label}
          </label>
        ))}
      </div>
    </details>
  );
}
