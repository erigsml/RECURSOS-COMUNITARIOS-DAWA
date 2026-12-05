export type EstadoReserva = 'Pendiente' | 'Aprobada' | 'Finalizada' | 'Cancelada';

export interface Reserva {
  id?: string;
  recursoId: string;
  vecinoId: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  motivo: string;
  estado: EstadoReserva;
}
