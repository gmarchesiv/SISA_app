export interface ResponsableSisa {
  id: string;
  nombre: string;
  cargo: string;
}

export const RESPONSABLES_DEMO: ResponsableSisa[] = [
  {
    id: '1',
    nombre: 'Dra. María Elena Quispe Torres',
    cargo: 'Médico Ocupacional',
  },
  {
    id: '2',
    nombre: 'Lic. Carlos Alberto Mendoza Ríos',
    cargo: 'Enfermero de Campo',
  },
  {
    id: '3',
    nombre: 'Téc. Lucía Fernanda Paredes Rojas',
    cargo: 'Técnica de Laboratorio Clínico',
  },
  {
    id: '4',
    nombre: 'Lic. Jorge Luis Huamán Salazar',
    cargo: 'Coordinador de Campaña SISA',
  },
];
