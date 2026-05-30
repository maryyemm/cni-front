// Database Models/Interfaces

export interface Admin {
  id?: number;
  login: string;
  pass: string;
  role: 'admin';
}

export interface Formateur {
  id: number;
  nom_prenom: string;
  specialite: string;
  direction: string;
  entreprise: string;
}

export interface Cycle {
  id: number;
  num_act: string;
  theme: string;
  date_deb: string;
  date_fin: string;
  for1: string;
  for2: string;
  for3: string;
  num_salle: number;
  image?: string | null;
  statut?: 'active' | 'terminee';
}

export interface ModuleResource {
  id: number;
  module_id: number;
  titre: string;
  fichier: string;
  created_at?: string;
}

export interface FormationModule {
  id: number;
  cycle_id: number;
  titre: string;
  description?: string | null;
  ordre: number;
  is_terminee: boolean;
  note_moyenne?: number | null;
  created_at?: string;
  updated_at?: string;
  resources: ModuleResource[];
}

export interface EnrolledCycleDetails extends Cycle {
  modules: FormationModule[];
  modules_total: number;
  modules_completed: number;
  progress_percent: number;
  note_moyenne?: number | null;
}

export interface Participant {
  id: number;
  nom_prenom: string;
  cin?: number;
  entreprise?: string;
  tel_fix?: string;
  email?: string;
  image?: string;
}

export interface CycleParticipant {
  id: number;
  nom_complet: string;
  email: string;
  telephone?: string;
  image?: string | null;
  date_inscription?: string;
}

export interface ParticipantModuleNote {
  id?: number;
  user_id: number;
  cycle_id: number;
  module_id: number;
  note: number;
  created_at?: string;
  updated_at?: string;
}

export interface CycleParticipantsNotesPayload {
  participants: CycleParticipant[];
  modules: FormationModule[];
  notes: ParticipantModuleNote[];
}

export interface User {
  id?: number;
  nom_complet: string;
  email: string;
  telephone?: string;
  date_naissance?: string | null;
  scolarite?: string | null;
  specialite?: string | null;
  password?: string;
  role: 'user' | 'admin' | 'formateur';
  image?: string;
  cv?: string | null;
  statut?: 'pending' | 'validated' | 'rejected';
}

export interface Message {
  id?: number;
  user_id: number;
  sender: 'formateur' | 'admin';
  content: string;
  is_read: number;
  created_at?: string;
}

export interface RegisteredFormateur {
  id: number;
  nom_complet: string;
  email: string;
  telephone?: string;
  image?: string | null;
  cv?: string | null;
  statut: 'pending' | 'validated' | 'rejected';
  created_at?: string;
}

export interface AdminEtudiant {
  id: number;
  nom_complet: string;
  email: string;
  telephone?: string;
  date_naissance?: string | null;
  scolarite?: string | null;
  specialite?: string | null;
  image?: string | null;
  formations_count: number;
  created_at?: string;
}

export interface Notification {
  id: number;
  recipient_id: number | null;
  recipient_role: 'admin' | 'formateur' | 'user';
  type: 'inscription' | 'cv_uploaded' | 'validated' | 'rejected';
  message: string;
  data?: Record<string, unknown> | null;
  is_read: number;
  created_at: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
  role?: 'admin' | 'user' | 'formateur';
}

// Certificate Models
export interface Certificate {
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
  titre: string;
  description?: string;
}

// Course Material Models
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
