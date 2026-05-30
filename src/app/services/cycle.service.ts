import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cycle } from '../models/index';

interface ApiResponse {
  success: boolean;
  message: string;
  id?: number;
}

@Injectable({ providedIn: 'root' })
export class CycleService {
  private apiUrl = 'http://localhost:5000/api/cycles';

  constructor(private http: HttpClient) {}

  /**
   * Get all cycles
   */
  getAll(): Observable<Cycle[]> {
    return this.http.get<Cycle[]>(this.apiUrl);
  }

  /**
   * Get single cycle by ID
   */
  getById(id: number): Observable<Cycle> {
    return this.http.get<Cycle>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new cycle
   */
  create(cycle: Cycle): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(this.apiUrl, cycle);
  }

  /**
   * Update existing cycle
   */
  update(id: number, cycle: Cycle): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.apiUrl}/${id}`, cycle);
  }

  /**
   * Delete cycle
   */
  delete(id: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.apiUrl}/${id}`);
  }
}
