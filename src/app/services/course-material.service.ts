import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CourseMaterial {
  id: number;
  cycle_id: number;
  titre: string;
  description?: string;
  fichier: string;
  type?: string;
  created_at: string;
  uploaded_by?: number;
  uploaded_by_name?: string;
}

export interface UploadMaterialRequest {
  cycle_id: number;
  titre: string;
  description?: string;
}

@Injectable({
  providedIn: 'root',
})
export class CourseMaterialService {
  private apiUrl = '/api/support';

  constructor(private http: HttpClient) {}

  // Get all support materials uploaded by formateur
  getAllMaterials(): Observable<CourseMaterial[]> {
    return this.http.get<CourseMaterial[]>(`${this.apiUrl}/`);
  }

  // Get support materials for a specific course (for students)
  getCourseMaterials(cycleId: number): Observable<{
    success: boolean;
    materials: CourseMaterial[];
  }> {
    return this.http.get<any>(`${this.apiUrl}/course/${cycleId}`);
  }

  // Upload a new course material
  uploadMaterial(
    cycleId: number,
    titre: string,
    file: File,
    description?: string
  ): Observable<CourseMaterial> {
    const formData = new FormData();
    formData.append('cycle_id', cycleId.toString());
    formData.append('titre', titre);
    formData.append('fichier', file);
    if (description) {
      formData.append('description', description);
    }

    return this.http.post<CourseMaterial>(`${this.apiUrl}/`, formData);
  }

  // Download a course material
  downloadMaterial(materialId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/download/${materialId}`, { responseType: 'blob' });
  }

  // Delete a course material
  deleteMaterial(materialId: number): Observable<{ success: boolean }> {
    return this.http.delete<any>(`${this.apiUrl}/${materialId}`);
  }
}
