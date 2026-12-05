import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Vecino } from '../models/Vecino';

@Injectable({
  providedIn: 'root',
})
export class VecinosJson {
  private vecinosUrl = 'http://127.0.0.1:3000/vecinos';

  constructor(private http: HttpClient) {}

  getVecinos(): Observable<Vecino[]> {
    return this.http.get<Vecino[]>(this.vecinosUrl);
  }

  getVecinoById(id: string): Observable<Vecino> {
    return this.http.get<Vecino>(`${this.vecinosUrl}/${id}`);
  }

  searchVecinos(texto: string): Observable<Vecino[]> {
    return this.http
      .get<Vecino[]>(this.vecinosUrl)
      .pipe(map((lista) => lista.filter((x) => x.nombres.toLowerCase().includes(texto.toLowerCase()))));
  }

  addVecino(vecino: Vecino): Observable<Vecino> {
    return this.http.post<Vecino>(this.vecinosUrl, vecino);
  }

  updateVecino(vecino: Vecino): Observable<Vecino> {
    return this.http.put<Vecino>(`${this.vecinosUrl}/${vecino.id}`, vecino);
  }

  deleteVecino(id: string): Observable<void> {
    return this.http.delete<void>(`${this.vecinosUrl}/${id}`);
  }
}
