import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export interface ApoderadoRecord {
  id: string;
  dni: string;
  apellidos: string;
  nombres: string;
  telefono: string;
  correo: string;
}

export interface ParticipanteRecord {
  id: string;
  dni: string;
  apoderadoId: string | null;
  apellidos: string;
  nombres: string;
  sexo: 'Masculino' | 'Femenino';
  telefono: string;
}

export const DEMO_APODERADOS: ApoderadoRecord[] = [
  {
    id: '201',
    dni: '42851934',
    apellidos: 'Chávez Medina',
    nombres: 'Rosaura',
    telefono: '932714685',
    correo: 'rosaura.chavez@apoderado.pe',
  },
  {
    id: '202',
    dni: '45120876',
    apellidos: 'Condori Flores',
    nombres: 'Miguel Ángel',
    telefono: '987326451',
    correo: 'miguel.condori@apoderado.pe',
  },
  {
    id: '203',
    dni: '40983412',
    apellidos: 'Vargas Luna',
    nombres: 'Elena Patricia',
    telefono: '951680234',
    correo: 'elena.vargas@apoderado.pe',
  },
  {
    id: '204',
    dni: '46719205',
    apellidos: 'Rojas Ccahuana',
    nombres: 'Luis Fernando',
    telefono: '974205863',
    correo: 'luis.rojas@apoderado.pe',
  },
];

export const DEMO_PARTICIPANTES: ParticipanteRecord[] = [
  {
    id: 'p1',
    dni: '78412503',
    apoderadoId: '201',
    apellidos: 'Chávez Quispe',
    nombres: 'Mateo Sebastián',
    sexo: 'Masculino',
    telefono: '',
  },
  {
    id: 'p2',
    dni: '78412504',
    apoderadoId: '201',
    apellidos: 'Chávez Quispe',
    nombres: 'Valeria Sofía',
    sexo: 'Femenino',
    telefono: '',
  },
  {
    id: 'p3',
    dni: '79120438',
    apoderadoId: '202',
    apellidos: 'Condori Mamani',
    nombres: 'Diego Alejandro',
    sexo: 'Masculino',
    telefono: '',
  },
  {
    id: 'p4',
    dni: '77540921',
    apoderadoId: '203',
    apellidos: 'Vargas Salazar',
    nombres: 'Camila Andrea',
    sexo: 'Femenino',
    telefono: '',
  },
  {
    id: 'p5',
    dni: '77540922',
    apoderadoId: '203',
    apellidos: 'Vargas Salazar',
    nombres: 'Lucas Gabriel',
    sexo: 'Masculino',
    telefono: '',
  },
  {
    id: 'p6',
    dni: '80194326',
    apoderadoId: '204',
    apellidos: 'Rojas Huamán',
    nombres: 'Thiago Nicolás',
    sexo: 'Masculino',
    telefono: '',
  },
  {
    id: 'p7',
    dni: '41289563',
    apoderadoId: null,
    apellidos: 'Quispe Mamani',
    nombres: 'Juan Carlos',
    sexo: 'Masculino',
    telefono: '',
  },
  {
    id: 'p8',
    dni: '44718290',
    apoderadoId: null,
    apellidos: 'Flores Huamán',
    nombres: 'Ana Lucía',
    sexo: 'Femenino',
    telefono: '',
  },
  {
    id: 'p9',
    dni: '47832104',
    apoderadoId: null,
    apellidos: 'Salazar Ramos',
    nombres: 'Pedro Antonio',
    sexo: 'Masculino',
    telefono: '',
  },
  {
    id: 'p10',
    dni: '43605817',
    apoderadoId: null,
    apellidos: 'Mendoza Ccahuana',
    nombres: 'Carmen Rosa',
    sexo: 'Femenino',
    telefono: '',
  },
];

interface PadronRecordsValue {
  apoderados: ApoderadoRecord[];
  participantes: ParticipanteRecord[];
  updateApoderadoPhone: (id: string, telefono: string) => void;
  updateParticipantePhone: (id: string, telefono: string) => void;
}

const PadronRecordsContext = createContext<PadronRecordsValue | null>(null);
const GUARDIAN_PHONE_STORAGE_KEY = 'sisa_demo_apoderado_phones';
const GUARDIAN_PHONE_ID_MIGRATION_KEY = 'sisa_demo_apoderado_phone_id_migration';
const GUARDIAN_PHONE_SEED_VERSION_KEY = 'sisa_demo_apoderado_phone_seed_version';
const PARTICIPANT_PHONE_STORAGE_KEY = 'sisa_demo_participante_phones';
const LEGACY_GUARDIAN_ID_BY_ID: Record<string, string> = {
  '201': '1',
  '202': '2',
  '203': '3',
  '204': '4',
};

function loadPhones(key: string): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? '{}');
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    return Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string',
      ),
    );
  } catch {
    return {};
  }
}

function loadGuardianPhones(): Record<string, string> {
  const phones = loadPhones(GUARDIAN_PHONE_STORAGE_KEY);
  if (typeof window === 'undefined') return phones;

  try {
    if (window.localStorage.getItem(GUARDIAN_PHONE_ID_MIGRATION_KEY) !== '1') {
      for (const record of DEMO_APODERADOS) {
        const legacyId = LEGACY_GUARDIAN_ID_BY_ID[record.id];
        if (!legacyId) continue;

        const legacyPhone = phones[legacyId];
        if (!phones[record.id]?.trim()) {
          phones[record.id] = legacyPhone?.trim() ? legacyPhone : record.telefono;
        }
        delete phones[legacyId];
      }
      window.localStorage.setItem(GUARDIAN_PHONE_ID_MIGRATION_KEY, '1');
    }

    if (window.localStorage.getItem(GUARDIAN_PHONE_SEED_VERSION_KEY) !== '1') {
      for (const record of DEMO_APODERADOS) {
        if (!phones[record.id]?.trim()) {
          phones[record.id] = record.telefono;
        }
      }
      window.localStorage.setItem(GUARDIAN_PHONE_SEED_VERSION_KEY, '1');
    }
  } catch {
    return Object.fromEntries(
      DEMO_APODERADOS.map((record) => [record.id, record.telefono]),
    );
  }

  return phones;
}

function savePhones(key: string, phones: Record<string, string>) {
  try {
    window.localStorage.setItem(key, JSON.stringify(phones));
  } catch {
    // Keep in-memory edits available if browser storage is unavailable.
  }
}

export function PadronRecordsProvider({ children }: { children: ReactNode }) {
  const [guardianPhones, setGuardianPhones] = useState(() =>
    loadGuardianPhones(),
  );
  const [participantPhones, setParticipantPhones] = useState(
    loadPhones(PARTICIPANT_PHONE_STORAGE_KEY),
  );

  useEffect(() => {
    savePhones(GUARDIAN_PHONE_STORAGE_KEY, guardianPhones);
  }, [guardianPhones]);

  useEffect(() => {
    savePhones(PARTICIPANT_PHONE_STORAGE_KEY, participantPhones);
  }, [participantPhones]);

  const apoderados = DEMO_APODERADOS.map((record) => ({
    ...record,
    telefono: guardianPhones[record.id] ?? record.telefono,
  }));
  const participantes = DEMO_PARTICIPANTES.map((record) => ({
    ...record,
    telefono: participantPhones[record.id] ?? record.telefono,
  }));

  return (
    <PadronRecordsContext.Provider
      value={{
        apoderados,
        participantes,
        updateApoderadoPhone: (id, telefono) =>
          setGuardianPhones((current) => ({ ...current, [id]: telefono })),
        updateParticipantePhone: (id, telefono) =>
          setParticipantPhones((current) => ({ ...current, [id]: telefono })),
      }}
    >
      {children}
    </PadronRecordsContext.Provider>
  );
}

export function usePadronRecords() {
  const context = useContext(PadronRecordsContext);
  if (!context) {
    throw new Error('usePadronRecords must be used inside PadronRecordsProvider');
  }
  return context;
}
