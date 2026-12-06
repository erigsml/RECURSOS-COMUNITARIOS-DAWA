import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Mantenimiento } from '../../models/Mantenimiento';
import { Recurso } from '../../models/Recurso';
import { MantenimientosJson } from '../../services/mantenimientos-json';
import { RecursosJson } from '../../services/recursos-json';
import { Alerta } from '../shared/alerta/alerta';
import { Buscador } from '../shared/buscador/buscador';

//Mantenimientos
//Fase 1: listado y búsqueda
@Component({
  imports: [CurrencyPipe, DatePipe, Alerta, Buscador],
  selector: 'app-crud-mantenimientos',
  styleUrl: './crud-mantenimientos.css',
  templateUrl: './crud-mantenimientos.html',
})
export class CrudMantenimientos implements OnInit {
  private miservicio = inject(MantenimientosJson);
  private recursosServicio = inject(RecursosJson);

  //Signals (estado)
  mantenimientos = signal<Mantenimiento[]>([]);
  recursos = signal<Recurso[]>([]);
  filtro = signal('');
  cargando = signal(false);
  mensaje = signal('');
  tipoMensaje = signal<'success' | 'danger'>('success');

  //agrega el nombre del recurso a cada mantenimiento y ordena del más reciente al más antiguo
  mantenimientosConRecurso = computed(() =>
    this.mantenimientos()
      .map((m) => {
        const recurso = this.recursos().find((r) => r.id == m.recursoId);
        return { ...m, recursoNombre: recurso ? recurso.nombre : 'Sin recurso' };
      })
      .sort((a, b) => b.fecha.localeCompare(a.fecha)),
  );

  //lista que se muestra en la tabla según lo escrito en el buscador
  mantenimientosFiltrados = computed(() => {
    const texto = this.filtro();
    return this.mantenimientosConRecurso().filter((m) =>
      `${m.recursoNombre} ${m.tipo} ${m.descripcion} ${m.resuelto ? 'resuelto' : 'pendiente'}`
        .toLowerCase()
        .includes(texto),
    );
  });

  //resumen que aparece sobre la tabla
  pendientes = computed(() => this.mantenimientos().filter((m) => !m.resuelto).length);
  costoTotal = computed(() => this.mantenimientos().reduce((suma, m) => suma + m.costo, 0));

  ngOnInit(): void {
    this.cargarRecursos();
    this.cargarMantenimientos();
  }

  cargarMantenimientos() {
    this.cargando.set(true);
    this.miservicio.getMantenimientos().subscribe({
      next: (data: Mantenimiento[]) => {
        this.mantenimientos.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.mostrar('danger', 'No se pudieron cargar los mantenimientos. Revise que json-server esté encendido.');
      },
    });
  }

  cargarRecursos() {
    this.recursosServicio.getRecursos().subscribe({
      next: (data: Recurso[]) => this.recursos.set(data),
      error: () => this.mostrar('danger', 'No se pudieron cargar los recursos.'),
    });
  }

  //texto que envía el buscador reutilizable
  search(texto: string) {
    this.filtro.set(texto);
  }

  mostrar(tipo: 'success' | 'danger', texto: string) {
    this.tipoMensaje.set(tipo);
    this.mensaje.set(texto);
  }
}
