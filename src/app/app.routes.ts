import { Routes } from '@angular/router';
import { Inicio } from './components/inicio/inicio';
import { CrudRecursos } from './components/crud-recursos/crud-recursos';
import { CatalogoRecursos } from './components/catalogo-recursos/catalogo-recursos';
import { CrudReservas } from './components/crud-reservas/crud-reservas';
import { HistorialUso } from './components/historial-uso/historial-uso';
import { CrudVecinos } from './components/crud-vecinos/crud-vecinos';
import { CrudMantenimientos } from './components/crud-mantenimientos/crud-mantenimientos';

export const routes: Routes = [
  { path: 'inicio', component: Inicio, title: 'Inicio' },
  {
    path: 'recursos',
    children: [
      { path: '', component: CrudRecursos, title: 'Gestión de recursos' },
      { path: 'catalogo', component: CatalogoRecursos, title: 'Catálogo de recursos' },
    ],
  },
  {
    path: 'reservas',
    children: [
      { path: '', component: CrudReservas, title: 'Reservas' },
      { path: 'historial', component: HistorialUso, title: 'Historial de uso' },
    ],
  },
  { path: 'vecinos', component: CrudVecinos, title: 'Vecinos' },
  { path: 'mantenimientos', component: CrudMantenimientos, title: 'Mantenimientos' },
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: '**', redirectTo: 'inicio' },
];
