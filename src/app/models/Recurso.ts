export type TipoRecurso = 'Instalación' | 'Herramienta';

export interface Recurso {
  id?: string;
  nombre: string;
  tipo: TipoRecurso;
  ubicacion: string;
  capacidad: number;
  requiereGarantia: boolean;
  disponible: boolean;
  descripcion: string;
  imagen?: string;
}
