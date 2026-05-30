import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cycle, EnrolledCycleDetails } from '../models/index';

interface ApiResponse {
  success: boolean;
  message: string;
  id?: number;
}

@Injectable({ providedIn: 'root' })
export class InscriptionService {
  private apiUrl = 'http://localhost:5000/api/inscriptions';

  constructor(private http: HttpClient) {}

  // Get own inscriptions using the JWT token (no userId needed)
  getMyInscriptions(): Observable<Cycle[]> {
    return this.http.get<Cycle[]>(`${this.apiUrl}/mes-inscriptions`);
  }

  // Get own inscriptions with modules/resources/progress
  getMyInscriptionsDetail(): Observable<EnrolledCycleDetails[]> {
    return this.http.get<EnrolledCycleDetails[]>(`${this.apiUrl}/mes-inscriptions-detail`);
  }

  // Get any user's inscriptions (admin or legacy use)
  getUserInscriptions(userId: number): Observable<Cycle[]> {
    return this.http.get<Cycle[]>(`${this.apiUrl}/user/${userId}`);
  }

  // Enroll using token identity — only cycle_id needed
  enroll(cycleId: number): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(this.apiUrl, { cycle_id: cycleId });
  }

  // Unenroll using token identity — only cycle_id needed
  unenroll(cycleId: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.apiUrl}?cycle_id=${cycleId}`);
  }
}
