export type TipoMantenimiento = 'Preventivo' | 'Correctivo';

export interface Mantenimiento {
  id?: string;
  recursoId: string;
  fecha: string;
  tipo: TipoMantenimiento;
  descripcion: string;
  costo: number;
  resuelto: boolean;
}
