import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Reserva } from '../models/Reserva';

@Injectable({
  providedIn: 'root',
})
export class ReservasJson {
  private reservasUrl = 'http://127.0.0.1:3000/reservas';

  constructor(private http: HttpClient) {}

  getReservas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(this.reservasUrl);
  }

  getReservaById(id: string): Observable<Reserva> {
    return this.http.get<Reserva>(`${this.reservasUrl}/${id}`);
  }

  searchReservas(texto: string): Observable<Reserva[]> {
    return this.http
      .get<Reserva[]>(this.reservasUrl)
      .pipe(map((lista) => lista.filter((x) => x.motivo.toLowerCase().includes(texto.toLowerCase()))));
  }

  addReserva(reserva: Reserva): Observable<Reserva> {
    return this.http.post<Reserva>(this.reservasUrl, reserva);
  }

  updateReserva(reserva: Reserva): Observable<Reserva> {
    return this.http.put<Reserva>(`${this.reservasUrl}/${reserva.id}`, reserva);
  }

  deleteReserva(id: string): Observable<void> {
    return this.http.delete<void>(`${this.reservasUrl}/${id}`);
  }
}
