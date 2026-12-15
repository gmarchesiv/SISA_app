const preguntas = {
  16: {
    titulo: 'Sin anemia: acción realizada',
    opciones: [
      'Se orientó iniciar o continuar la suplementación preventiva en el establecimiento, según la edad',
      'Se orientó al adolescente o su apoderado para que repita la prueba de hemoglobina en los próximos 3 meses',
    ],
  },
  17: {
    titulo: 'Anemia leve o moderada: acción realizada',
    opciones: [
      'Derivación al establecimiento de salud, con seguimiento hasta confirmar su asistencia',
      'La persona o el apoderado rechazó la derivación',
    ],
  },
  18: {
    titulo: 'Anemia severa: acción realizada',
    opciones: [
      'Referencia inmediata a un establecimiento de mayor capacidad resolutiva',
      'La persona o el apoderado rechazó la referencia',
    ],
  },
};

const numeroPorResultado = {
  sin_anemia: 16,
  anemia_leve: 17,
  anemia_moderada: 17,
  anemia_severa: 18,
} as const;

export type ClasificacionAnemia = keyof typeof numeroPorResultado;

export default function AccionSegunResultado({
  clasificacion,
}: {
  clasificacion: ClasificacionAnemia;
}) {
  const numero = numeroPorResultado[clasificacion];
  const { titulo, opciones } = preguntas[numero];

  return (
    <section aria-labelledby="accion-heading" className="space-y-5 pt-2">
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
        <span aria-hidden="true" className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0" />
        <h3 id="accion-heading" className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]">
          ACCIÓN SEGÚN EL RESULTADO
        </h3>
      </div>
      <fieldset key={numero} className="space-y-3">
        <legend className="text-sm sm:text-base font-semibold text-[#000077]">
          {numero}. {titulo}
        </legend>
        {opciones.map((opcion) => (
          <label key={opcion} className="flex items-start gap-3 cursor-pointer">
            <input
              type={numero === 16 ? 'checkbox' : 'radio'}
              name={`accion_${numero}`}
              value={opcion}
              className="peer w-6 h-6 shrink-0 cursor-pointer accent-[#FC7000] focus-visible:outline-[#1367FF]"
            />
            <span className="text-sm sm:text-base leading-6 font-medium text-[#4D4D51] peer-checked:text-[#000077]">
              {opcion}
            </span>
          </label>
        ))}
      </fieldset>
    </section>
  );
}
