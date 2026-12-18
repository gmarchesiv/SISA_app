import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  getListApoderadosQueryKey,
  getListParticipantesQueryKey,
  useListApoderados,
  useListParticipantes,
  useUpdateApoderado,
  useUpdateParticipante,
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
  direccion: string | null;
  idDepartamento: number | null;
  idProvincia: number | null;
  idDistrito: number | null;
  idUnidad: number | null;
}

interface PadronRecordsValue {
  apoderados: ApoderadoRecord[];
  apoderadosLoading: boolean;
  apoderadosError: string | null;
  participantes: ParticipanteRecord[];
  participantesLoading: boolean;
  participantesError: string | null;
  updateApoderadoPhone: (id: string, telefono: string) => Promise<void>;
  updateParticipantePhone: (id: string, telefono: string) => Promise<void>;
}

const PadronRecordsContext = createContext<PadronRecordsValue | null>(null);

export function PadronRecordsProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const apoderadosQuery = useListApoderados();
  const participantesQuery = useListParticipantes();
  const updateApoderadoMutation = useUpdateApoderado();
  const updateParticipanteMutation = useUpdateParticipante();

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
      (participantesQuery.data ?? []).map((record) => ({
        id: String(record.id),
        dni: record.nDocumento,
        fechaNacimiento: record.fechaNacimiento,
        apoderadoId: record.idApoderado === null ? null : String(record.idApoderado),
        apellidos: record.apellidos,
        nombres: record.nombres,
        sexo: record.sexo,
        gestante: record.gestante,
        telefono: record.telefono ?? '',
        correo: record.correo,
        direccion: record.direccion,
        idDepartamento: record.idDepartamento,
        idProvincia: record.idProvincia,
        idDistrito: record.idDistrito,
        idUnidad: record.idUnidad,
      })),
    [participantesQuery.data],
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

  async function updateParticipantePhone(id: string, telefono: string) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId < 1) {
      throw new Error('ID de participante inválido.');
    }
    await updateParticipanteMutation.mutateAsync({
      id: numericId,
      data: { telefono: telefono.trim() || null },
    });
    await queryClient.invalidateQueries({
      queryKey: getListParticipantesQueryKey(),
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
        participantesLoading: participantesQuery.isLoading,
        participantesError: participantesQuery.isError
          ? participantesQuery.error.message
          : null,
        updateApoderadoPhone,
        updateParticipantePhone,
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
