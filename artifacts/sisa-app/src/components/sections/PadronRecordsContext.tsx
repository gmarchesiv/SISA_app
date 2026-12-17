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
  apoderadoId: string | null;
  apellidos: string;
  nombres: string;
  sexo: 'Masculino' | 'Femenino';
  telefono: string;
}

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
  apoderadosLoading: boolean;
  apoderadosError: string | null;
  participantes: ParticipanteRecord[];
  updateApoderadoPhone: (id: string, telefono: string) => Promise<void>;
  updateParticipantePhone: (id: string, telefono: string) => void;
}

const PadronRecordsContext = createContext<PadronRecordsValue | null>(null);
const PARTICIPANT_PHONE_STORAGE_KEY = 'sisa_demo_participante_phones';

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
    loadPhones(PARTICIPANT_PHONE_STORAGE_KEY),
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
