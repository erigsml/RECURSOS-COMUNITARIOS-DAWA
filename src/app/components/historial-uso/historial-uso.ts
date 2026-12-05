import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Reserva } from '../../models/Reserva';
import { Recurso } from '../../models/Recurso';
import { Vecino } from '../../models/Vecino';
import { ReservasJson } from '../../services/reservas-json';
import { RecursosJson } from '../../services/recursos-json';
import { VecinosJson } from '../../services/vecinos-json';
import { Alerta } from '../shared/alerta/alerta';
import { Buscador } from '../shared/buscador/buscador';

@Component({
  imports: [MatCardModule, Alerta, Buscador],
  selector: 'app-historial-uso',
  styleUrl: './historial-uso.css',
  templateUrl: './historial-uso.html',
})
export class HistorialUso implements OnInit {
  reservas = signal<Reserva[]>([]);
  recursos = signal<Recurso[]>([]);
  vecinos = signal<Vecino[]>([]);
  recursoSeleccionado = signal('');
  filtro = signal('');
  error = signal('');

  private reservasServicio = inject(ReservasJson);
  private recursosServicio = inject(RecursosJson);
  private vecinosServicio = inject(VecinosJson);

  historial = computed(() => {
    return this.reservas()
      .filter((r) => r.estado == 'Finalizada')
      .map((reserva) => {
        const recurso = this.recursos().find((r) => r.id == reserva.recursoId);
        const vecino = this.vecinos().find((v) => v.id == reserva.vecinoId);
        return {
          ...reserva,
          recursoNombre: recurso ? recurso.nombre : 'Sin recurso',
          vecinoNombre: vecino ? vecino.nombres : 'Sin vecino',
          horas: this.calcularHoras(reserva.horaInicio, reserva.horaFin),
        };
      })
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  });

  historialFiltrado = computed(() => {
    const texto = this.filtro();
    const recursoId = this.recursoSeleccionado();
    return this.historial().filter(
      (r) =>
        (recursoId == '' || r.recursoId == recursoId) &&
        (r.vecinoNombre.toLowerCase().includes(texto) ||
          r.recursoNombre.toLowerCase().includes(texto) ||
          r.motivo.toLowerCase().includes(texto))
    );
  });

  resumen = computed(() => {
    return this.recursos()
      .map((recurso) => {
        const usos = this.historial().filter((r) => r.recursoId == recurso.id);
        return {
          id: recurso.id,
          nombre: recurso.nombre,
          tipo: recurso.tipo,
          usos: usos.length,
          horas: usos.reduce((total, r) => total + r.horas, 0),
        };
      })
      .filter((r) => r.usos > 0);
  });

  totalHoras = computed(() => this.historialFiltrado().reduce((total, r) => total + r.horas, 0));

  ngOnInit(): void {
    this.reservasServicio.getReservas().subscribe({
      next: (data: Reserva[]) => this.reservas.set(data),
      error: () => this.error.set('No se pudo cargar el historial. Verifique que json-server esté en ejecución.'),
    });
    this.recursosServicio.getRecursos().subscribe({
      next: (data: Recurso[]) => this.recursos.set(data),
      error: () => this.error.set('No se pudieron cargar los recursos.'),
    });
    this.vecinosServicio.getVecinos().subscribe({
      next: (data: Vecino[]) => this.vecinos.set(data),
      error: () => this.error.set('No se pudieron cargar los vecinos.'),
    });
  }

  calcularHoras(inicio: string, fin: string): number {
    const [hi, mi] = inicio.split(':').map(Number);
    const [hf, mf] = fin.split(':').map(Number);
    return (hf * 60 + mf - (hi * 60 + mi)) / 60;
  }

  seleccionarRecurso(combo: HTMLSelectElement) {
    this.recursoSeleccionado.set(combo.value);
  }

  search(texto: string) {
    this.filtro.set(texto);
  }
}
