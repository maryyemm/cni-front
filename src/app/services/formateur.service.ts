import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Formateur } from '../models/index';

interface ApiResponse {
  success: boolean;
  message: string;
  id?: number;
}

@Injectable({ providedIn: 'root' })
export class FormateurService {
  private apiUrl = 'http://localhost:5000/api/formateurs';

  constructor(private http: HttpClient) {}

  /**
   * Get all formateurs
   */
  getAll(): Observable<Formateur[]> {
    return this.http.get<Formateur[]>(this.apiUrl);
  }

  /**
   * Get single formateur by ID
   */
  getById(id: number): Observable<Formateur> {
    return this.http.get<Formateur>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new formateur
   */
  create(formateur: Formateur): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(this.apiUrl, formateur);
  }

  /**
   * Update existing formateur
   */
  update(id: number, formateur: Formateur): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.apiUrl}/${id}`, formateur);
  }

  /**
   * Delete formateur
   */
  delete(id: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.apiUrl}/${id}`);
  }
}
