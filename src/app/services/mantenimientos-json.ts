import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Mantenimiento } from '../models/Mantenimiento';

@Injectable({
  providedIn: 'root',
})
export class MantenimientosJson {
  private mantenimientosUrl = 'http://127.0.0.1:3000/mantenimientos';

  constructor(private http: HttpClient) {}

  getMantenimientos(): Observable<Mantenimiento[]> {
    return this.http.get<Mantenimiento[]>(this.mantenimientosUrl);
  }

  getMantenimientoById(id: string): Observable<Mantenimiento> {
    return this.http.get<Mantenimiento>(`${this.mantenimientosUrl}/${id}`);
  }

  searchMantenimientos(texto: string): Observable<Mantenimiento[]> {
    return this.http
      .get<Mantenimiento[]>(this.mantenimientosUrl)
      .pipe(map((lista) => lista.filter((x) => x.descripcion.toLowerCase().includes(texto.toLowerCase()))));
  }

  addMantenimiento(mantenimiento: Mantenimiento): Observable<Mantenimiento> {
    return this.http.post<Mantenimiento>(this.mantenimientosUrl, mantenimiento);
  }

  updateMantenimiento(mantenimiento: Mantenimiento): Observable<Mantenimiento> {
    return this.http.put<Mantenimiento>(`${this.mantenimientosUrl}/${mantenimiento.id}`, mantenimiento);
  }

  deleteMantenimiento(id: string): Observable<void> {
    return this.http.delete<void>(`${this.mantenimientosUrl}/${id}`);
  }
}
