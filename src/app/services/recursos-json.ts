import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Recurso } from '../models/Recurso';

@Injectable({
  providedIn: 'root',
})
export class RecursosJson {
  private recursosUrl = 'http://127.0.0.1:3000/recursos';

  constructor(private http: HttpClient) {}

  getRecursos(): Observable<Recurso[]> {
    return this.http.get<Recurso[]>(this.recursosUrl);
  }

  getRecursoById(id: string): Observable<Recurso> {
    return this.http.get<Recurso>(`${this.recursosUrl}/${id}`);
  }

  searchRecursos(texto: string): Observable<Recurso[]> {
    return this.http
      .get<Recurso[]>(this.recursosUrl)
      .pipe(map((lista) => lista.filter((x) => x.nombre.toLowerCase().includes(texto.toLowerCase()))));
  }

  addRecurso(recurso: Recurso): Observable<Recurso> {
    return this.http.post<Recurso>(this.recursosUrl, recurso);
  }

  updateRecurso(recurso: Recurso): Observable<Recurso> {
    return this.http.put<Recurso>(`${this.recursosUrl}/${recurso.id}`, recurso);
  }

  deleteRecurso(id: string): Observable<void> {
    return this.http.delete<void>(`${this.recursosUrl}/${id}`);
  }
}
