import { createContext, useContext } from 'react';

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
  idDepartamento4m: number | null;
  idProvincia4m: number | null;
  idDistrito4m: number | null;
  idUnidad: number | null;
}

export interface PadronRecordsValue {
  apoderados: ApoderadoRecord[];
  apoderadosLoading: boolean;
  apoderadosError: string | null;
  participantes: ParticipanteRecord[];
  participantesLoading: boolean;
  participantesError: string | null;
  updateApoderadoPhone: (id: string, telefono: string) => Promise<void>;
  updateParticipantePhone: (id: string, telefono: string) => Promise<void>;
}

export const PadronRecordsContext = createContext<PadronRecordsValue | null>(null);

export function usePadronRecords() {
  const context = useContext(PadronRecordsContext);
  if (!context) {
    throw new Error('usePadronRecords must be used inside PadronRecordsProvider');
  }
  return context;
}
