import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Vecino } from '../../models/Vecino';
import { VecinosJson } from '../../services/vecinos-json';
import { Alerta } from '../shared/alerta/alerta';
import { Buscador } from '../shared/buscador/buscador';

//Vecinos — a cargo de: Daniel Arias
//Fase 1: listado de vecinos con búsqueda.
@Component({
  imports: [Alerta, Buscador],
  selector: 'app-crud-vecinos',
  styleUrl: './crud-vecinos.css',
  templateUrl: './crud-vecinos.html',
})
export class CrudVecinos implements OnInit {
  private miservicio = inject(VecinosJson);

  //Signals (estado)
  vecinos = signal<Vecino[]>([]);
  filtro = signal('');
  cargando = signal(false);
  mensaje = signal('');
  tipoMensaje = signal<'success' | 'danger'>('success');

  //lista que se muestra en la tabla: se recalcula sola cuando cambian vecinos o filtro
  vecinosFiltrados = computed(() => {
    const texto = this.filtro();
    if (!texto) return this.vecinos();
    return this.vecinos().filter((v) =>
      `${v.cedula} ${v.nombres} ${v.telefono} ${v.email} mz ${v.manzana} villa ${v.villa}`
        .toLowerCase()
        .includes(texto),
    );
  });

  ngOnInit(): void {
    this.cargarVecinos();
  }

  //cargar todos los vecinos desde json-server
  cargarVecinos() {
    this.cargando.set(true);
    this.miservicio.getVecinos().subscribe({
      next: (data: Vecino[]) => {
        this.vecinos.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.mostrar('danger', 'No se pudo conectar con el servidor. Verifique que json-server esté en ejecución.');
      },
    });
  }

  //texto que envía el buscador reutilizable
  search(texto: string) {
    this.filtro.set(texto);
  }

  mostrar(tipo: 'success' | 'danger', texto: string) {
    this.tipoMensaje.set(tipo);
    this.mensaje.set(texto);
    setTimeout(() => this.mensaje.set(''), 4000);
  }
}