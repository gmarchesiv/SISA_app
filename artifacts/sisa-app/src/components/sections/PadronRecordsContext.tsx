import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  getListApoderadosQueryKey,
  useListApoderados,
  useUpdateApoderado,
} from '@workspace/api-client-react';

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
  fechaNacimiento: string;
  apoderadoId: string | null;
  apellidos: string;
  nombres: string;
  sexo: 'Masculino' | 'Femenino';
  gestante: 'Sí' | 'No';
  telefono: string;
  correo: string | null;
}

export const DEMO_PARTICIPANTES: ParticipanteRecord[] = [
  {
    id: '101',
    dni: '78412503',
    fechaNacimiento: '2013-10-14',
    apoderadoId: '201',
    apellidos: 'Chávez Quispe',
    nombres: 'Mateo Sebastián',
    sexo: 'Masculino',
    gestante: 'No',
    telefono: '',
    correo: null,
  },
  {
    id: '102',
    dni: '78412504',
    fechaNacimiento: '2014-09-10',
    apoderadoId: '201',
    apellidos: 'Chávez Quispe',
    nombres: 'Valeria Sofía',
    sexo: 'Femenino',
    gestante: 'No',
    telefono: '',
    correo: null,
  },
  {
    id: '103',
    dni: '79120438',
    fechaNacimiento: '2026-01-25',
    apoderadoId: '202',
    apellidos: 'Condori Mamani',
    nombres: 'Diego Alejandro',
    sexo: 'Masculino',
    gestante: 'No',
    telefono: '',
    correo: null,
  },
  {
    id: '104',
    dni: '77540921',
    fechaNacimiento: '2019-10-10',
    apoderadoId: '203',
    apellidos: 'Vargas Salazar',
    nombres: 'Camila Andrea',
    sexo: 'Femenino',
    gestante: 'No',
    telefono: '',
    correo: null,
  },
  {
    id: '105',
    dni: '77540922',
    fechaNacimiento: '2022-10-10',
    apoderadoId: '203',
    apellidos: 'Vargas Salazar',
    nombres: 'Lucas Gabriel',
    sexo: 'Masculino',
    gestante: 'No',
    telefono: '',
    correo: null,
  },
  {
    id: '106',
    dni: '80194326',
    fechaNacimiento: '2024-12-03',
    apoderadoId: '204',
    apellidos: 'Rojas Huamán',
    nombres: 'Thiago Nicolás',
    sexo: 'Masculino',
    gestante: 'No',
    telefono: '',
    correo: null,
  },
  {
    id: '107',
    dni: '41289563',
    fechaNacimiento: '2000-03-03',
    apoderadoId: null,
    apellidos: 'Quispe Mamani',
    nombres: 'Juan Carlos',
    sexo: 'Masculino',
    gestante: 'No',
    telefono: '910284673',
    correo: 'juan.quispe@participante.pe',
  },
  {
    id: '108',
    dni: '44718290',
    fechaNacimiento: '2000-02-01',
    apoderadoId: null,
    apellidos: 'Flores Huamán',
    nombres: 'Ana Lucía',
    sexo: 'Femenino',
    gestante: 'Sí',
    telefono: '936715842',
    correo: 'ana.flores@participante.pe',
  },
  {
    id: '109',
    dni: '47832104',
    fechaNacimiento: '1975-05-05',
    apoderadoId: null,
    apellidos: 'Salazar Ramos',
    nombres: 'Pedro Antonio',
    sexo: 'Masculino',
    gestante: 'No',
    telefono: '958204371',
    correo: 'pedro.salazar@participante.pe',
  },
  {
    id: '110',
    dni: '43605817',
    fechaNacimiento: '2001-02-01',
    apoderadoId: null,
    apellidos: 'Mendoza Ccahuana',
    nombres: 'Carmen Rosa',
    sexo: 'Femenino',
    gestante: 'Sí',
    telefono: '982641507',
    correo: 'carmen.mendoza@participante.pe',
  },
];

interface PadronRecordsValue {
  apoderados: ApoderadoRecord[];
  apoderadosLoading: boolean;
  apoderadosError: string | null;
  participantes: ParticipanteRecord[];
  updateApoderadoPhone: (id: string, telefono: string) => Promise<void>;
  updateParticipantePhone: (id: string, telefono: string) => void;
}

const PadronRecordsContext = createContext<PadronRecordsValue | null>(null);
const PARTICIPANT_PHONE_STORAGE_KEY = 'sisa_demo_participante_phones';
const PARTICIPANT_PHONE_ID_MIGRATION_KEY = 'sisa_demo_participante_phone_id_migration';
const PARTICIPANT_PHONE_SEED_VERSION_KEY = 'sisa_demo_participant_phone_seed_version';
const LEGACY_PARTICIPANT_ID_BY_ID: Record<string, string> = {
  '101': 'p1',
  '102': 'p2',
  '103': 'p3',
  '104': 'p4',
  '105': 'p5',
  '106': 'p6',
  '107': 'p7',
  '108': 'p8',
  '109': 'p9',
  '110': 'p10',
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

function loadParticipantPhones(): Record<string, string> {
  const phones = loadPhones(PARTICIPANT_PHONE_STORAGE_KEY);
  if (typeof window === 'undefined') return phones;

  try {
    if (window.localStorage.getItem(PARTICIPANT_PHONE_ID_MIGRATION_KEY) !== '1') {
      for (const participant of DEMO_PARTICIPANTES) {
        const legacyId = LEGACY_PARTICIPANT_ID_BY_ID[participant.id];
        const legacyPhone = phones[legacyId];
        if (!(participant.id in phones) && legacyPhone !== undefined) {
          phones[participant.id] = legacyPhone;
        }
        delete phones[legacyId];
      }
      window.localStorage.setItem(PARTICIPANT_PHONE_ID_MIGRATION_KEY, '1');
    }

    if (window.localStorage.getItem(PARTICIPANT_PHONE_SEED_VERSION_KEY) !== '1') {
      for (const participant of DEMO_PARTICIPANTES) {
        if (participant.telefono && !phones[participant.id]?.trim()) {
          phones[participant.id] = participant.telefono;
        }
      }
      window.localStorage.setItem(PARTICIPANT_PHONE_SEED_VERSION_KEY, '1');
    }
  } catch {
    return phones;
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
  const queryClient = useQueryClient();
  const apoderadosQuery = useListApoderados();
  const updateApoderadoMutation = useUpdateApoderado();

  const [participantPhones, setParticipantPhones] = useState(() =>
    loadParticipantPhones(),
  );

  useEffect(() => {
    savePhones(PARTICIPANT_PHONE_STORAGE_KEY, participantPhones);
  }, [participantPhones]);

  const apoderados = useMemo<ApoderadoRecord[]>(
    () =>
      (apoderadosQuery.data ?? []).map((record) => ({
        id: String(record.id),
        dni: record.nDocumento,
        apellidos: record.apellidos,
        nombres: record.nombres,
        telefono: record.telefono ?? '',
        correo: record.correo ?? '',
      })),
    [apoderadosQuery.data],
  );

  const participantes = useMemo<ParticipanteRecord[]>(
    () =>
      DEMO_PARTICIPANTES.map((record) => ({
        ...record,
        telefono: participantPhones[record.id] ?? record.telefono,
      })),
    [participantPhones],
  );

  async function updateApoderadoPhone(id: string, telefono: string) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId < 1) {
      throw new Error('ID de apoderado inválido.');
    }
    await updateApoderadoMutation.mutateAsync({
      id: numericId,
      data: { telefono: telefono.trim() || null },
    });
    await queryClient.invalidateQueries({
      queryKey: getListApoderadosQueryKey(),
    });
  }

  return (
    <PadronRecordsContext.Provider
      value={{
        apoderados,
        apoderadosLoading: apoderadosQuery.isLoading,
        apoderadosError: apoderadosQuery.isError
          ? apoderadosQuery.error.message
          : null,
        participantes,
        updateApoderadoPhone,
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
