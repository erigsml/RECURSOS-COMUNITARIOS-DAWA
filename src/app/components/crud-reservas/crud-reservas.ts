import { Component, computed, ElementRef, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Reserva } from '../../models/Reserva';
import { Recurso } from '../../models/Recurso';
import { Vecino } from '../../models/Vecino';
import { Mantenimiento } from '../../models/Mantenimiento';
import { ReservasJson } from '../../services/reservas-json';
import { RecursosJson } from '../../services/recursos-json';
import { VecinosJson } from '../../services/vecinos-json';
import { MantenimientosJson } from '../../services/mantenimientos-json';
import { Alerta } from '../shared/alerta/alerta';
import { Buscador } from '../shared/buscador/buscador';
import { ConfirmDialog } from '../shared/confirm-dialog/confirm-dialog';

declare const bootstrap: any;

@Component({
  imports: [ReactiveFormsModule, Alerta, Buscador],
  selector: 'app-crud-reservas',
  styleUrl: './crud-reservas.css',
  templateUrl: './crud-reservas.html',
})
export class CrudReservas implements OnInit {
  reservas = signal<Reserva[]>([]);
  recursos = signal<Recurso[]>([]);
  vecinos = signal<Vecino[]>([]);
  mantenimientos = signal<Mantenimiento[]>([]);
  filtro = signal('');

  reservasConNombres = computed(() => {
    return this.reservas().map((reserva) => {
      const recurso = this.recursos().find((r) => r.id == reserva.recursoId);
      const vecino = this.vecinos().find((v) => v.id == reserva.vecinoId);
      return {
        ...reserva,
        recursoNombre: recurso ? recurso.nombre : 'Sin recurso',
        vecinoNombre: vecino ? vecino.nombres : 'Sin vecino',
      };
    });
  });

  reservasFiltradas = computed(() => {
    const texto = this.filtro();
    return this.reservasConNombres().filter(
      (r) =>
        r.vecinoNombre.toLowerCase().includes(texto) ||
        r.recursoNombre.toLowerCase().includes(texto) ||
        r.motivo.toLowerCase().includes(texto) ||
        r.estado.toLowerCase().includes(texto)
    );
  });

  private miservicio = inject(ReservasJson);
  private recursosServicio = inject(RecursosJson);
  private vecinosServicio = inject(VecinosJson);
  private mantenimientosServicio = inject(MantenimientosJson);
  private formBuilder = inject(FormBuilder);
  private dialog = inject(MatDialog);

  formReserva!: FormGroup;
  editingId: string | null = null;
  estados = ['Pendiente', 'Aprobada', 'Finalizada', 'Cancelada'];
  hoy = new Date().toISOString().split('T')[0];
  modalRef: any;

  mensaje = signal('');
  tipoMensaje = signal<'success' | 'danger'>('success');
  errorForm = signal('');

  @ViewChild('reservaModalRef') modalElement!: ElementRef;

  ngOnInit(): void {
    this.initForm();
    this.cargarDatos();
  }

  ngAfterViewInit(): void {
    this.modalRef = new bootstrap.Modal(this.modalElement.nativeElement);
  }

  initForm() {
    this.formReserva = this.formBuilder.group({
      vecinoId: ['', Validators.required],
      recursoId: ['', Validators.required],
      fecha: ['', Validators.required],
      horaInicio: ['', Validators.required],
      horaFin: ['', Validators.required],
      motivo: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      estado: ['Pendiente', Validators.required],
    });
  }

  cargarDatos() {
    this.miservicio.getReservas().subscribe({
      next: (data: Reserva[]) => this.reservas.set(data),
      error: () => this.mostrarMensaje('No se pudieron cargar las reservas. Verifique que json-server esté en ejecución.', 'danger'),
    });
    this.recursosServicio.getRecursos().subscribe({
      next: (data: Recurso[]) => this.recursos.set(data),
      error: () => this.mostrarMensaje('No se pudieron cargar los recursos.', 'danger'),
    });
    this.vecinosServicio.getVecinos().subscribe({
      next: (data: Vecino[]) => this.vecinos.set(data),
      error: () => this.mostrarMensaje('No se pudieron cargar los vecinos.', 'danger'),
    });
    this.mantenimientosServicio.getMantenimientos().subscribe({
      next: (data: Mantenimiento[]) => this.mantenimientos.set(data),
      error: () => this.mostrarMensaje('No se pudieron cargar los mantenimientos.', 'danger'),
    });
  }

  mostrarMensaje(texto: string, tipo: 'success' | 'danger') {
    this.tipoMensaje.set(tipo);
    this.mensaje.set(texto);
  }

  search(texto: string) {
    this.filtro.set(texto);
  }

  campoInvalido(campo: string): boolean {
    const control = this.formReserva.get(campo);
    return !!control && control.invalid && control.touched;
  }

  openNew() {
    this.editingId = null;
    this.errorForm.set('');
    this.formReserva.reset({ vecinoId: '', recursoId: '', estado: 'Pendiente' });
    this.modalRef.show();
  }

  openEdit(reserva: Reserva) {
    this.editingId = reserva.id!;
    this.errorForm.set('');
    this.formReserva.patchValue(reserva);
    this.modalRef.show();
  }

  validarReserva(data: Reserva): string {
    if (data.horaFin <= data.horaInicio) {
      return 'La hora de fin debe ser posterior a la hora de inicio.';
    }
    if (this.editingId == null && data.fecha < this.hoy) {
      return 'No se puede registrar una reserva en una fecha pasada.';
    }

    const vecino = this.vecinos().find((v) => v.id == data.vecinoId);
    if (vecino && !vecino.activo) {
      return `El vecino ${vecino.nombres} está inactivo y no puede reservar.`;
    }

    const recurso = this.recursos().find((r) => r.id == data.recursoId);
    const enMantenimiento = this.mantenimientos().some(
      (m) => m.recursoId == data.recursoId && !m.resuelto
    );
    if (recurso && (!recurso.disponible || enMantenimiento)) {
      return `El recurso ${recurso.nombre} está en mantenimiento o no disponible.`;
    }

    if (data.estado != 'Cancelada') {
      const choque = this.reservas().find(
        (r) =>
          r.id != this.editingId &&
          r.recursoId == data.recursoId &&
          r.fecha == data.fecha &&
          r.estado != 'Cancelada' &&
          data.horaInicio < r.horaFin &&
          data.horaFin > r.horaInicio
      );
      if (choque) {
        return `El recurso ya está reservado ese día de ${choque.horaInicio} a ${choque.horaFin}.`;
      }
    }
    return '';
  }

  save() {
    if (this.formReserva.invalid) {
      this.formReserva.markAllAsTouched();
      return;
    }

    const data: Reserva = this.formReserva.value;
    const error = this.validarReserva(data);
    if (error) {
      this.errorForm.set(error);
      return;
    }

    if (this.editingId != null) {
      const dataConId = { ...data, id: this.editingId };
      this.miservicio.updateReserva(dataConId).subscribe({
        next: (actualizada) => {
          this.reservas.update((lista) => lista.map((r) => (r.id == actualizada.id ? actualizada : r)));
          this.modalRef.hide();
          this.mostrarMensaje('Reserva actualizada correctamente.', 'success');
        },
        error: () => this.errorForm.set('No se pudo actualizar la reserva. Intente nuevamente.'),
      });
    } else {
      this.miservicio.addReserva(data).subscribe({
        next: (nueva) => {
          this.reservas.update((lista) => [...lista, nueva]);
          this.modalRef.hide();
          this.mostrarMensaje('Reserva registrada correctamente.', 'success');
        },
        error: () => this.errorForm.set('No se pudo registrar la reserva. Intente nuevamente.'),
      });
    }
  }

  delete(reserva: { id?: string; recursoNombre: string; fecha: string }) {
    const ref = this.dialog.open(ConfirmDialog, {
      data: {
        titulo: 'Eliminar reserva',
        mensaje: `¿Está seguro de eliminar la reserva de ${reserva.recursoNombre} del ${reserva.fecha}?`,
        icono: 'delete',
        textoAceptar: 'Eliminar',
        textoCancelar: 'Cancelar',
      },
    });
    ref.afterClosed().subscribe((confirmado) => {
      if (confirmado) {
        this.miservicio.deleteReserva(reserva.id!).subscribe({
          next: () => {
            this.reservas.update((lista) => lista.filter((r) => r.id !== reserva.id));
            this.mostrarMensaje('Reserva eliminada correctamente.', 'success');
          },
          error: () => this.mostrarMensaje('No se pudo eliminar la reserva.', 'danger'),
        });
      }
    });
  }

  colorEstado(estado: string): string {
    switch (estado) {
      case 'Aprobada': return 'text-bg-success';
      case 'Pendiente': return 'text-bg-warning';
      case 'Cancelada': return 'text-bg-danger';
      default: return 'text-bg-secondary';
    }
  }
}
