import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AdminEtudiant, Cycle, CycleParticipantsNotesPayload, EnrolledCycleDetails, FormationModule, Formateur, Message, ModuleResource, Participant, ParticipantModuleNote, RegisteredFormateur, User } from '../models/index';

export interface SignupPayload {
  nom_complet: string;
  email: string;
  telephone?: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private apiUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  /**
   * Get HTTP headers with token if available
   */
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${token}` : '',
    });
  }

  // ===== AUTHENTICATION =====

  signup(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/signup`, formData);
  }

  getPublicFormations(): Observable<Cycle[]> {
    return this.http
      .get<{ success: boolean; formations: Cycle[] }>(`${this.apiUrl}/auth/formations-public`)
      .pipe(map((response) => response.formations || []));
  }

  getProfile(): Observable<User> {
    return this.http
      .get<{ success: boolean; user: User }>(`${this.apiUrl}/auth/profile`)
      .pipe(map((r) => r.user));
  }

  updateProfile(formData: FormData): Observable<User> {
    // No Content-Type header — browser sets multipart/form-data boundary automatically
    return this.http
      .put<{ success: boolean; user: User }>(`${this.apiUrl}/auth/profile`, formData)
      .pipe(map((r) => r.user));
  }

  // ===== CYCLES (FORMATIONS) =====

  getCycles(): Observable<Cycle[]> {
    return this.http.get<Cycle[]>(`${this.apiUrl}/cycles`, {
      headers: this.getHeaders(),
    });
  }

  getCycleById(id: number): Observable<Cycle> {
    return this.http.get<Cycle>(`${this.apiUrl}/cycles/${id}`, {
      headers: this.getHeaders(),
    });
  }

  createCycle(data: Partial<Cycle>, imageFile?: File | null): Observable<any> {
    const fd = this.cycleToFormData(data, imageFile);
    return this.http.post(`${this.apiUrl}/cycles`, fd);
  }

  updateCycle(id: number, data: Partial<Cycle>, imageFile?: File | null): Observable<any> {
    const fd = this.cycleToFormData(data, imageFile);
    return this.http.put(`${this.apiUrl}/cycles/${id}`, fd);
  }

  private cycleToFormData(data: Partial<Cycle>, imageFile?: File | null): FormData {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== null && v !== undefined && k !== 'image') fd.append(k, String(v));
    });
    if (imageFile) fd.append('image', imageFile);
    return fd;
  }

  marquerCycleTerminee(id: number): Observable<any> {
    const fd = new FormData();
    fd.append('statut', 'terminee');
    return this.http.put(`${this.apiUrl}/cycles/${id}`, fd);
  }

  deleteCycle(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/cycles/${id}`, {
      headers: this.getHeaders(),
    });
  }

  // ===== FORMATEURS (TRAINERS) =====

  getFormateurs(): Observable<Formateur[]> {
    return this.http.get<Formateur[]>(`${this.apiUrl}/formateurs`, {
      headers: this.getHeaders(),
    });
  }

  getFormateurById(id: number): Observable<Formateur> {
    return this.http.get<Formateur>(`${this.apiUrl}/formateurs/${id}`, {
      headers: this.getHeaders(),
    });
  }

  createFormateur(formateur: Formateur): Observable<any> {
    return this.http.post(`${this.apiUrl}/formateurs`, formateur, {
      headers: this.getHeaders(),
    });
  }

  updateFormateur(id: number, formateur: Formateur): Observable<any> {
    return this.http.put(`${this.apiUrl}/formateurs/${id}`, formateur, {
      headers: this.getHeaders(),
    });
  }

  deleteFormateur(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/formateurs/${id}`, {
      headers: this.getHeaders(),
    });
  }

  // ===== PARTICIPANTS =====

  getParticipants(): Observable<Participant[]> {
    return this.http.get<Participant[]>(`${this.apiUrl}/participants`, {
      headers: this.getHeaders(),
    });
  }

  getParticipantById(id: number): Observable<Participant> {
    return this.http.get<Participant>(
      `${this.apiUrl}/participants/${id}`,
      {
        headers: this.getHeaders(),
      },
    );
  }

  createParticipant(participant: Participant): Observable<any> {
    return this.http.post(`${this.apiUrl}/participants`, participant, {
      headers: this.getHeaders(),
    });
  }

  updateParticipant(id: number, participant: Participant): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/participants/${id}`,
      participant,
      {
        headers: this.getHeaders(),
      },
    );
  }

  deleteParticipant(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/participants/${id}`, {
      headers: this.getHeaders(),
    });
  }

  // ===== SUPPORT DE COURS =====

  getSupportDocs(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/support`);
  }

  uploadSupportDoc(cycleId: number, titre: string, file: File): Observable<any> {
    const fd = new FormData();
    fd.append('cycle_id', String(cycleId));
    fd.append('titre', titre);
    fd.append('fichier', file);
    return this.http.post(`${this.apiUrl}/support`, fd);
  }

  deleteSupportDoc(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/support/${id}`);
  }

  // ===== MODULES DE FORMATION =====

  getModulesByCycle(cycleId: number): Observable<FormationModule[]> {
    return this.http.get<FormationModule[]>(`${this.apiUrl}/modules/cycle/${cycleId}`);
  }

  createModule(payload: {
    cycle_id: number;
    titre: string;
    description?: string;
    ordre?: number;
    is_terminee?: boolean;
    note_moyenne?: number | null;
  }): Observable<FormationModule> {
    return this.http.post<FormationModule>(`${this.apiUrl}/modules`, payload);
  }

  updateModule(
    moduleId: number,
    payload: {
      titre?: string;
      description?: string;
      ordre?: number;
      is_terminee?: boolean;
      note_moyenne?: number | null;
    },
  ): Observable<FormationModule> {
    return this.http.put<FormationModule>(`${this.apiUrl}/modules/${moduleId}`, payload);
  }

  deleteModule(moduleId: number): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`${this.apiUrl}/modules/${moduleId}`);
  }

  uploadModuleResource(moduleId: number, titre: string, file: File): Observable<ModuleResource> {
    const fd = new FormData();
    fd.append('titre', titre);
    fd.append('fichier', file);
    return this.http.post<ModuleResource>(`${this.apiUrl}/modules/${moduleId}/resources`, fd);
  }

  deleteModuleResource(resourceId: number): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`${this.apiUrl}/modules/resources/${resourceId}`);
  }

  getMyInscriptionsDetail(): Observable<EnrolledCycleDetails[]> {
    return this.http.get<EnrolledCycleDetails[]>(`${this.apiUrl}/inscriptions/mes-inscriptions-detail`);
  }

  // ===== FORMATEUR PARTICIPANTS =====

  getMesParticipants(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/participants/mes-participants`);
  }

  getCycleParticipantsWithNotes(cycleId: number): Observable<CycleParticipantsNotesPayload> {
    return this.http.get<CycleParticipantsNotesPayload>(`${this.apiUrl}/participants/cycle/${cycleId}/module-notes`);
  }

  upsertParticipantModuleNote(payload: {
    cycle_id: number;
    module_id: number;
    user_id: number;
    note: number;
  }): Observable<{ success: boolean; note: ParticipantModuleNote }> {
    return this.http.put<{ success: boolean; note: ParticipantModuleNote }>(
      `${this.apiUrl}/participants/module-note`,
      payload,
    );
  }

  // ===== MESSAGES =====

  getMyMessages(): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.apiUrl}/messages`);
  }

  getMessagesForUser(userId: number): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.apiUrl}/messages/user/${userId}`);
  }

  sendMessage(content: string, userId?: number): Observable<Message> {
    return this.http.post<Message>(`${this.apiUrl}/messages`, { content, user_id: userId });
  }

  getUnreadCounts(): Observable<{ user_id: number; count: number }[]> {
    return this.http.get<{ user_id: number; count: number }[]>(`${this.apiUrl}/messages/unread-counts`);
  }

  // ===== ADMIN: REGISTERED FORMATEURS =====

  getFormateursInscrits(): Observable<RegisteredFormateur[]> {
    return this.http.get<RegisteredFormateur[]>(`${this.apiUrl}/auth/formateurs-inscrits`);
  }

  getEtudiants(): Observable<AdminEtudiant[]> {
    return this.http.get<AdminEtudiant[]>(`${this.apiUrl}/auth/etudiants`);
  }

  updateEtudiant(id: number, formData: FormData): Observable<{ success: boolean; etudiant: AdminEtudiant }> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({ Authorization: token ? `Bearer ${token}` : '' });
    return this.http.put<{ success: boolean; etudiant: AdminEtudiant }>(
      `${this.apiUrl}/auth/etudiants/${id}`, formData, { headers }
    );
  }

  updateRegisteredFormateur(id: number, formData: FormData): Observable<{ success: boolean; user: RegisteredFormateur }> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({ Authorization: token ? `Bearer ${token}` : '' });
    return this.http.put<{ success: boolean; user: RegisteredFormateur }>(
      `${this.apiUrl}/auth/formateurs-inscrits/${id}`, formData, { headers }
    );
  }

  deleteEtudiant(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/auth/etudiants/${id}`, { headers: this.getHeaders() }
    );
  }

  validateFormateur(userId: number, statut: 'validated' | 'rejected'): Observable<any> {
    return this.http.put(`${this.apiUrl}/auth/validate/${userId}`, { statut });
  }

  // ===== INSCRIPTIONS =====

  getUserInscriptions(userId: number): Observable<Cycle[]> {
    return this.http.get<Cycle[]>(
      `${this.apiUrl}/inscriptions/user/${userId}`,
      {
        headers: this.getHeaders(),
      },
    );
  }

  registerForCycle(_userId: number, cycleId: number): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/inscriptions`,
      {
        cycle_id: cycleId,
      },
      {
        headers: this.getHeaders(),
      },
    );
  }

  unregisterFromCycle(_userId: number, cycleId: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/inscriptions?cycle_id=${cycleId}`,
      {
        headers: this.getHeaders(),
      },
    );
  }
}
