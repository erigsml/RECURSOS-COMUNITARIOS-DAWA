import { AfterViewInit, Component, computed, ElementRef, inject, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Vecino } from '../../models/Vecino';
import { VecinosJson } from '../../services/vecinos-json';
import { Alerta } from '../shared/alerta/alerta';
import { Buscador } from '../shared/buscador/buscador';
import { ConfirmDialog } from '../shared/confirm-dialog/confirm-dialog';

//existe una variable llamada bootstrap en tiempo de ejecución (bootstrap.bundle.min.js en index.html)
declare const bootstrap: any;

//Vecinos — a cargo de: Daniel Arias
//Fase 1: listado y búsqueda, fase 2: formulario en modal para registrar y editar, fase 3: eliminar con confirmación.
@Component({
  imports: [ReactiveFormsModule, Alerta, Buscador],
  selector: 'app-crud-vecinos',
  styleUrl: './crud-vecinos.css',
  templateUrl: './crud-vecinos.html',
})
export class CrudVecinos implements OnInit, AfterViewInit, OnDestroy {
  private miservicio = inject(VecinosJson);
  private dialog = inject(MatDialog);
  formBuilder = inject(FormBuilder);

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

  //variables para manejo de formulario y ventana modal
  formVecino!: FormGroup;
  editingId: string | null = null; //null = nuevo vecino; con valor = se está editando
  manzanas = ['1', '2', '3', '4', '5', '6'];
  modalRef: any; //representa a la ventana modal del formulario

  @ViewChild('vecinoModalRef') modalElement!: ElementRef;

  ngOnInit(): void {
    this.initForm();
    this.cargarVecinos();
  }

  ngAfterViewInit(): void {
    //le decimos a bootstrap que cree la ventana modal en base al div #vecinoModalRef
    //(si bootstrap no está cargado, por ejemplo en las pruebas unitarias, no se crea el modal)
    if (typeof bootstrap !== 'undefined') {
      this.modalRef = new bootstrap.Modal(this.modalElement.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.modalRef?.dispose?.();
  }

  initForm() {
    this.formVecino = this.formBuilder.group({
      nombres: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]], //caja de texto
      cedula: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/), this.cedulaUnica.bind(this)]], //caja de texto
      manzana: ['', Validators.required], //select
      villa: ['', [Validators.required, Validators.pattern(/^[0-9]{1,3}$/)]], //caja de texto
      telefono: ['', [Validators.required, Validators.pattern(/^[0-9]{7,10}$/)]], //caja de texto
      email: ['', [Validators.required, Validators.email]], //campo de tipo email
      activo: [true], //check
    });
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

  //abrir form de nuevo vecino
  openNew() {
    this.editingId = null;
    this.formVecino.reset({ nombres: '', cedula: '', manzana: '', villa: '', telefono: '', email: '', activo: true });
    this.modalRef?.show();
  }

  //abrir form de editar vecino
  openEdit(vecino: Vecino) {
    this.editingId = vecino.id ?? null;
    this.formVecino.reset(); //limpia el estado "tocado" del formulario anterior
    this.formVecino.patchValue(vecino); //carga los datos del vecino en los controles
    this.modalRef?.show();
  }

  //guardar vecino (nuevo o editado)
  save() {
    if (this.formVecino.invalid) {
      this.formVecino.markAllAsTouched(); //para que aparezcan los mensajes de error
      return;
    }

    const data: Vecino = { ...this.formVecino.value, nombres: this.formVecino.value.nombres.trim() };
    const peticion =
      this.editingId != null
        ? this.miservicio.updateVecino({ ...data, id: this.editingId })
        : this.miservicio.addVecino(data);
    const texto = this.editingId != null ? 'Vecino actualizado correctamente.' : 'Vecino registrado correctamente.';

    peticion.subscribe({
      next: () => {
        this.modalRef?.hide();
        this.mostrar('success', texto);
        this.cargarVecinos();
      },
      error: () => this.mostrar('danger', 'No se pudo guardar el vecino. Intente nuevamente.'),
    });
  }

  //Eliminar vecino con la ventana de diálogo reutilizable
  delete(vecino: Vecino) {
    this.dialog
      .open(ConfirmDialog, {
        data: {
          titulo: 'Eliminar vecino',
          mensaje: `¿Seguro que desea eliminar a ${vecino.nombres}? Esta acción no se puede deshacer.`,
          icono: 'delete',
          textoAceptar: 'Eliminar',
          textoCancelar: 'Cancelar',
        },
      })
      .afterClosed()
      .subscribe((confirmado) => {
        if (!confirmado || !vecino.id) return;
        this.miservicio.deleteVecino(vecino.id).subscribe({
          next: () => {
            this.mostrar('success', 'Vecino eliminado correctamente.');
            this.cargarVecinos();
          },
          error: () => this.mostrar('danger', 'No se pudo eliminar el vecino. Intente nuevamente.'),
        });
      });
  }

  mostrar(tipo: 'success' | 'danger', texto: string) {
    this.tipoMensaje.set(tipo);
    this.mensaje.set(texto);
    setTimeout(() => this.mensaje.set(''), 4000);
  }

  //No permite registrar dos vecinos con la misma cédula
  private cedulaUnica(control: AbstractControl): ValidationErrors | null {
    const repetido = this.vecinos().some((v) => v.cedula === control.value && v.id !== this.editingId);
    return repetido ? { cedulaRepetida: true } : null;
  }
}