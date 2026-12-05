import { Component, inject, OnInit, signal } from '@angular/core';
import { Recurso } from '../../models/Recurso';
import { RecursosJson } from '../../services/recursos-json';
import { Buscador } from '../shared/buscador/buscador';

@Component({
  imports: [Buscador],
  selector: 'app-crud-recursos',
  styleUrl: './crud-recursos.css',
  templateUrl: './crud-recursos.html',
})
export class CrudRecursos implements OnInit {
  recursos = signal<Recurso[]>([]);

  private miservicio = inject(RecursosJson);

  ngOnInit(): void {
    this.cargar();
  }

  //cargar todos los recursos desde json-server
  cargar() {
    this.miservicio.getRecursos().subscribe((datos: Recurso[]) => {
      this.recursos.set(datos);
    });
  }

  //buscar recursos por nombre
  search(texto: string) {
    this.miservicio.searchRecursos(texto).subscribe((datos: Recurso[]) => {
      this.recursos.set(datos);
    });
  }
}
