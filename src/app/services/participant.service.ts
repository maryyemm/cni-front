import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Participant } from '../models/index';

interface ApiResponse {
  success: boolean;
  message: string;
  id?: number;
}

@Injectable({ providedIn: 'root' })
export class ParticipantService {
  private apiUrl = 'http://localhost:5000/api/participants';

  constructor(private http: HttpClient) {}

  /**
   * Get all participants
   */
  getAll(): Observable<Participant[]> {
    return this.http.get<Participant[]>(this.apiUrl);
  }

  /**
   * Get single participant by ID
   */
  getById(id: number): Observable<Participant> {
    return this.http.get<Participant>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new participant
   */
  create(participant: Participant): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(this.apiUrl, participant);
  }

  /**
   * Update existing participant
   */
  update(id: number, participant: Participant): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.apiUrl}/${id}`, participant);
  }

  /**
   * Delete participant
   */
  delete(id: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.apiUrl}/${id}`);
  }
}
