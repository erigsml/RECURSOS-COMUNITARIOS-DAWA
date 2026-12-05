import { Component, input, output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-buscador',
  styleUrl: './buscador.css',
  templateUrl: './buscador.html',
})
export class Buscador {
  placeholder = input<string>('Buscar...');
  buscar = output<string>();

  onBuscar(caja: HTMLInputElement) {
    this.buscar.emit(caja.value.trim().toLowerCase());
  }

  limpiar(caja: HTMLInputElement) {
    caja.value = '';
    this.buscar.emit('');
  }
}
