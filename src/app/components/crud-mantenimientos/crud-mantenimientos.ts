import { CurrencyPipe, DatePipe } from '@angular/common';
import { AfterViewInit, Component, computed, ElementRef, inject, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Mantenimiento, TipoMantenimiento } from '../../models/Mantenimiento';
import { Recurso } from '../../models/Recurso';
import { MantenimientosJson } from '../../services/mantenimientos-json';
import { RecursosJson } from '../../services/recursos-json';
import { Alerta } from '../shared/alerta/alerta';
import { Buscador } from '../shared/buscador/buscador';
import { ConfirmDialog } from '../shared/confirm-dialog/confirm-dialog';

//existe una variable llamada bootstrap en tiempo de ejecución (bootstrap.bundle.min.js en index.html)
declare const bootstrap: any;

//Mantenimientos
//Listado, búsqueda, registro, edición y eliminación de mantenimientos
@Component({
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe, Alerta, Buscador],
  selector: 'app-crud-mantenimientos',
  styleUrl: './crud-mantenimientos.css',
  templateUrl: './crud-mantenimientos.html',
})
export class CrudMantenimientos implements OnInit, AfterViewInit, OnDestroy {
  private miservicio = inject(MantenimientosJson);
  private recursosServicio = inject(RecursosJson);
  private formBuilder = inject(FormBuilder);
  private dialog = inject(MatDialog);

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

  //variables para manejo de formulario y ventana modal
  formMantenimiento!: FormGroup;
  editingId: string | null = null; //null = nuevo mantenimiento; con valor = se está editando
  tipos: TipoMantenimiento[] = ['Preventivo', 'Correctivo'];
  fechaMinima = '2020-01-01';
  errorForm = signal(''); //errores que se muestran dentro del modal
  guardando = signal(false); //evita registrar dos veces con doble clic
  modalRef: any; //representa a la ventana modal del formulario

  @ViewChild('mantenimientoModalRef') modalElement!: ElementRef;

  ngOnInit(): void {
    this.initForm();
    this.cargarRecursos();
    this.cargarMantenimientos();
  }

  ngAfterViewInit(): void {
    //le decimos a bootstrap que cree la ventana modal en base al div #mantenimientoModalRef
    this.modalRef = new bootstrap.Modal(this.modalElement.nativeElement);
  }

  ngOnDestroy(): void {
    this.modalRef?.dispose();
  }

  initForm() {
    this.formMantenimiento = this.formBuilder.group({
      recursoId: ['', Validators.required], //select
      fecha: ['', [Validators.required, this.fechaValida.bind(this)]], //campo de tipo fecha
      tipo: ['Preventivo', Validators.required], //radios
      descripcion: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(200), this.sinEspacios]], //área de texto
      costo: [null, [Validators.required, Validators.min(0), Validators.max(10000)]], //campo de tipo number
      resuelto: [false], //check
    });
  }

  //la fecha no puede ser anterior a la fecha mínima
  private fechaValida(control: AbstractControl): ValidationErrors | null {
    return control.value && control.value < this.fechaMinima ? { fechaMinima: true } : null;
  }

  //no permite una descripción que sean solo espacios en blanco
  private sinEspacios(control: AbstractControl): ValidationErrors | null {
    return control.value && !control.value.trim() ? { soloEspacios: true } : null;
  }

  campoInvalido(campo: string): boolean {
    const control = this.formMantenimiento.get(campo);
    return !!control && control.invalid && control.touched;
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

  //abrir form de nuevo mantenimiento
  openNew() {
    this.editingId = null;
    this.errorForm.set('');
    this.formMantenimiento.reset({ recursoId: '', fecha: '', tipo: 'Preventivo', descripcion: '', costo: null, resuelto: false });
    this.modalRef.show();
  }

  //abrir form de editar mantenimiento
  openEdit(mantenimiento: Mantenimiento) {
    this.editingId = mantenimiento.id ?? null;
    this.errorForm.set('');
    this.formMantenimiento.reset(); //limpia el estado "tocado" del formulario anterior
    this.formMantenimiento.patchValue(mantenimiento); //carga los datos en los controles
    this.modalRef.show();
  }

  //guardar mantenimiento (nuevo o editado)
  save() {
    if (this.formMantenimiento.invalid) {
      this.formMantenimiento.markAllAsTouched(); //para que aparezcan los mensajes de error
      return;
    }

    const valores = this.formMantenimiento.value;
    const data: Mantenimiento = {
      ...valores,
      descripcion: valores.descripcion.trim(),
      costo: Number(valores.costo),
    };

    const editando = this.editingId != null;
    const peticion = editando
      ? this.miservicio.updateMantenimiento({ ...data, id: this.editingId! })
      : this.miservicio.addMantenimiento(data);

    this.guardando.set(true);
    this.errorForm.set('');
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.modalRef.hide();
        this.mostrar('success', editando ? 'Mantenimiento actualizado correctamente.' : 'Mantenimiento registrado correctamente.');
        this.cargarMantenimientos(); //recargar la lista
      },
      error: () => {
        this.guardando.set(false);
        this.errorForm.set(
          editando ? 'No se pudo actualizar el mantenimiento. Intente nuevamente.' : 'No se pudo registrar el mantenimiento. Intente nuevamente.',
        );
      },
    });
  }

  //eliminar mantenimiento, pidiendo confirmación con el componente reutilizable
  delete(mantenimiento: { id?: string; recursoNombre: string; descripcion: string }) {
    const ref = this.dialog.open(ConfirmDialog, {
      data: {
        titulo: 'Eliminar mantenimiento',
        mensaje: `¿Está seguro de eliminar el mantenimiento de ${mantenimiento.recursoNombre} ("${mantenimiento.descripcion}")?`,
        icono: 'delete',
        textoAceptar: 'Eliminar',
        textoCancelar: 'Cancelar',
      },
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) return;
      this.miservicio.deleteMantenimiento(mantenimiento.id!).subscribe({
        next: () => {
          this.mantenimientos.update((lista) => lista.filter((m) => m.id !== mantenimiento.id));
          this.mostrar('success', 'Mantenimiento eliminado correctamente.');
        },
        error: () => this.mostrar('danger', 'No se pudo eliminar el mantenimiento. Intente nuevamente.'),
      });
    });
  }

  mostrar(tipo: 'success' | 'danger', texto: string) {
    this.tipoMensaje.set(tipo);
    this.mensaje.set(texto);
  }
}
