import { AfterViewInit, Component, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Recurso, TipoRecurso } from '../../models/Recurso';
import { RecursosJson } from '../../services/recursos-json';
import { Alerta } from '../shared/alerta/alerta';
import { Buscador } from '../shared/buscador/buscador';
import { ConfirmDialog } from '../shared/confirm-dialog/confirm-dialog';

//variable global de Bootstrap (se carga en index.html)
declare const bootstrap: any;

@Component({
  imports: [Alerta, Buscador, ReactiveFormsModule],
  selector: 'app-crud-recursos',
  styleUrl: './crud-recursos.css',
  templateUrl: './crud-recursos.html',
})
export class CrudRecursos implements OnInit, AfterViewInit {
  recursos = signal<Recurso[]>([]);

  mensaje = signal('');
  tipoMensaje = signal<'success' | 'danger'>('success');
  errorFormulario = signal('');

  private miservicio = inject(RecursosJson);
  private formBuilder = inject(FormBuilder);
  private dialog = inject(MatDialog);

  formRecurso!: FormGroup;
  editingId: string | null = null;
  tipos: TipoRecurso[] = ['Instalación', 'Herramienta'];
  modalRef: any;
  modalElement = viewChild.required<ElementRef>('recursoModalRef');

  ngOnInit(): void {
    this.initForm();
    this.cargar();
  }

  ngAfterViewInit(): void {
    this.modalRef = new bootstrap.Modal(this.modalElement().nativeElement);
  }

  initForm() {
    this.formRecurso = this.formBuilder.group({
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60)]],
      tipo: ['', [Validators.required]],
      ubicacion: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
      capacidad: [null, [Validators.required, Validators.min(1), Validators.max(500), Validators.pattern(/^[0-9]+$/)]],
      requiereGarantia: [false],
      disponible: [true],
      descripcion: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
    });
  }

  //cargar todos los recursos desde json-server
  cargar() {
    this.miservicio.getRecursos().subscribe({
      next: (datos: Recurso[]) => this.recursos.set(datos),
      error: () => this.mostrar('danger', 'No se pudo conectar con el servidor. Verifique que json-server esté en ejecución.'),
    });
  }

  //buscar recursos por nombre
  search(texto: string) {
    this.miservicio.searchRecursos(texto).subscribe({
      next: (datos: Recurso[]) => this.recursos.set(datos),
      error: () => this.mostrar('danger', 'No se pudo realizar la búsqueda. Intente de nuevo.'),
    });
  }

  delete(recurso: Recurso) {
    this.dialog
      .open(ConfirmDialog, {
        data: {
          titulo: 'Eliminar recurso',
          mensaje: `¿Está seguro de eliminar el recurso "${recurso.nombre}"?`,
          icono: 'delete',
          textoAceptar: 'Eliminar',
          textoCancelar: 'Cancelar',
        },
      })
      .afterClosed()
      .subscribe((confirmado) => {
        if (confirmado) {
          this.miservicio.deleteRecurso(recurso.id!).subscribe({
            next: () => {
              this.mostrar('success', 'Recurso eliminado correctamente');
              this.cargar();
            },
            error: () => this.mostrar('danger', 'No se pudo eliminar el recurso. Intente de nuevo.'),
          });
        }
      });
  }

  openNew() {
    this.editingId = null;
    this.errorFormulario.set('');
    this.formRecurso.reset({ nombre: '', tipo: '', ubicacion: '', capacidad: null, requiereGarantia: false, disponible: true, descripcion: '' });
    this.modalRef.show();
  }

  openEdit(recurso: Recurso) {
    this.editingId = recurso.id!;
    this.errorFormulario.set('');
    this.formRecurso.reset();
    this.formRecurso.patchValue(recurso);
    this.modalRef.show();
  }

  save() {
    if (this.formRecurso.invalid) {
      this.formRecurso.markAllAsTouched();
      return;
    }

    const data: Recurso = this.formRecurso.value;

    if (this.editingId != null) {
      const dataConId = { ...data, id: this.editingId };
      this.miservicio.updateRecurso(dataConId).subscribe({
        next: () => this.guardadoCorrecto('Recurso actualizado correctamente'),
        error: () => this.errorFormulario.set('No se pudo actualizar el recurso. Intente de nuevo.'),
      });
    } else {
      this.miservicio.addRecurso(data).subscribe({
        next: () => this.guardadoCorrecto('Recurso creado correctamente'),
        error: () => this.errorFormulario.set('No se pudo crear el recurso. Intente de nuevo.'),
      });
    }
  }

  guardadoCorrecto(texto: string) {
    this.modalRef.hide();
    this.mostrar('success', texto);
    this.cargar();
  }

  //true si el campo no cumple sus validaciones y el usuario ya lo tocó
  campoInvalido(campo: string): boolean {
    const control = this.formRecurso.get(campo);
    return !!control && control.invalid && control.touched;
  }

  mostrar(tipo: 'success' | 'danger', texto: string) {
    this.tipoMensaje.set(tipo);
    this.mensaje.set(texto);
  }
}
