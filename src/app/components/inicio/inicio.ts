import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { RecursosJson } from '../../services/recursos-json';
import { VecinosJson } from '../../services/vecinos-json';
import { ReservasJson } from '../../services/reservas-json';
import { MantenimientosJson } from '../../services/mantenimientos-json';
import { Alerta } from '../shared/alerta/alerta';

@Component({
  imports: [RouterLink, MatCardModule, MatButtonModule, Alerta],
  selector: 'app-inicio',
  styleUrl: './inicio.css',
  templateUrl: './inicio.html',
})
export class Inicio implements OnInit {
  private recursosServicio = inject(RecursosJson);
  private vecinosServicio = inject(VecinosJson);
  private reservasServicio = inject(ReservasJson);
  private mantenimientosServicio = inject(MantenimientosJson);

  totales = signal({ recursos: 0, disponibles: 0, vecinos: 0, reservas: 0, mantenimientos: 0 });
  error = signal('');

  ngOnInit(): void {
    forkJoin([
      this.recursosServicio.getRecursos(),
      this.vecinosServicio.getVecinos(),
      this.reservasServicio.getReservas(),
      this.mantenimientosServicio.getMantenimientos(),
    ]).subscribe({
      next: ([recursos, vecinos, reservas, mantenimientos]) => {
        this.totales.set({
          recursos: recursos.length,
          disponibles: recursos.filter((r) => r.disponible).length,
          vecinos: vecinos.length,
          reservas: reservas.length,
          mantenimientos: mantenimientos.length,
        });
      },
      error: () => this.error.set('No se pudo conectar con el servidor. Verifique que json-server esté en ejecución.'),
    });
  }
}
