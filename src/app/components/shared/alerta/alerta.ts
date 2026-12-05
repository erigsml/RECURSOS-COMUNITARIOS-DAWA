import { Component, input, output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-alerta',
  styleUrl: './alerta.css',
  templateUrl: './alerta.html',
})
export class Alerta {
  tipo = input<'success' | 'danger' | 'warning' | 'info'>('info');
  mensaje = input<string>('');
  cerrar = output<void>();

  icono(): string {
    switch (this.tipo()) {
      case 'success': return 'fa-circle-check';
      case 'danger': return 'fa-circle-xmark';
      case 'warning': return 'fa-triangle-exclamation';
      default: return 'fa-circle-info';
    }
  }
}
