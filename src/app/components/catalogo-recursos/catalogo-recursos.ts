import { Component, inject, OnInit, signal, TemplateRef, viewChild } from '@angular/core';
import { UpperCasePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Recurso } from '../../models/Recurso';
import { RecursosJson } from '../../services/recursos-json';
import { Alerta } from '../shared/alerta/alerta';
import { Buscador } from '../shared/buscador/buscador';

@Component({
  imports: [UpperCasePipe, MatCardModule, MatButtonModule, MatDialogModule, Alerta, Buscador],
  selector: 'app-catalogo-recursos',
  styleUrl: './catalogo-recursos.css',
  templateUrl: './catalogo-recursos.html',
})
export class CatalogoRecursos implements OnInit {
  recursos = signal<Recurso[]>([]);
  mensaje = signal('');

  private miservicio = inject(RecursosJson);
  private dialog = inject(MatDialog);
  recursoDialog = viewChild.required<TemplateRef<any>>('recursoDialog');

  ngOnInit(): void {
    this.miservicio.getRecursos().subscribe({
      next: (datos: Recurso[]) => this.recursos.set(datos),
      error: () => this.mensaje.set('No se pudo conectar con el servidor. Verifique que json-server esté en ejecución.'),
    });
  }

  //buscar recursos por nombre
  search(texto: string) {
    this.miservicio.searchRecursos(texto).subscribe({
      next: (datos: Recurso[]) => this.recursos.set(datos),
      error: () => this.mensaje.set('No se pudo realizar la búsqueda. Intente de nuevo.'),
    });
  }

  //abrir ventana de diálogo con el detalle del recurso
  openDialog(recurso: Recurso): void {
    this.dialog.open(this.recursoDialog(), {
      width: '450px',
      data: recurso,
    });
  }
}
