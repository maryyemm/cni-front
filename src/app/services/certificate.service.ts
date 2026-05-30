import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Certificate {
file_url: any;
nom_cycle: any;
certificate_name: any;
  id: number;
  user_id: number;
  cycle_id: number;
  titre: string;
  description?: string;
  fichier: string;
  issued_by?: number;
  issued_at: string;
  cycle_theme?: string;
  formateur_name?: string;
}

export interface IssueCertificateRequest {
  user_id: number;
  cycle_id: number;
  formateur_id: number;
  titre: string;
  description?: string;
}

@Injectable({
  providedIn: 'root',
})
export class CertificateService {
  createCertificate(data: { participant_id: any; titre: string; description: string; }) {
    throw new Error('Method not implemented.');
  }
  private apiUrl = 'http://localhost:5000/api/certificates';

  constructor(private http: HttpClient) {}

  // Get all certificates for the current user
  getMyPdfCertificates(): Observable<{ success: boolean; certificates: Certificate[] }> {
    return this.http.get<any>(`http://localhost:5000/api/inscriptions/my-certificates`);
  }

  // Get all certificates for a specific user (admin/formateur only)
  getUserCertificates(userId: number): Observable<{ success: boolean; certificates: Certificate[] }> {
    return this.http.get<any>(`${this.apiUrl}/user/${userId}`);
  }

  // Get a specific student's certificates
  getStudentCertificates(studentId: number): Observable<{ success?: boolean; certificates?: Certificate[]; data?: Certificate[] }> {
    return this.http.get<{ success?: boolean; certificates?: Certificate[]; data?: Certificate[] }>(
      `${this.apiUrl}/student/${studentId}`
    );
  }

  // Issue a certificate to a student
  issueCertificate(data: IssueCertificateRequest, file?: File): Observable<{
    success: boolean;
    message: string;
    certificate?: Certificate;
    emailSent?: boolean;
  }> {
    if (file) {
      const formData = new FormData();
      formData.append('user_id', data.user_id.toString());
      formData.append('cycle_id', data.cycle_id.toString());
      formData.append('issued_by', data.formateur_id.toString());
      formData.append('titre', data.titre);
      if (data.description) {
        formData.append('description', data.description);
      }
      formData.append('certificate', file);
      return this.http.post<any>(`${this.apiUrl}/send`, formData);
    }

    return this.http.post<any>(`${this.apiUrl}/`, data);
  }

  // Download a certificate
  downloadCertificate(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/download`, { responseType: 'blob' });
  }

  // Delete a certificate
  deleteCertificate(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
