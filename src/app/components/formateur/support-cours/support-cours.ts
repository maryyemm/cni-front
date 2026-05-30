import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { ApiService } from '../../../services/api';
import { Cycle } from '../../../models/index';

interface SupportDoc {
  id: number;
  cycle_id: number;
  titre: string;
  fichier: string;
  cycle_theme: string;
  num_act: string;
  created_at: string;
}

@Component({
  selector: 'app-formateur-support-cours',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './support-cours.html',
  styleUrls: ['./support-cours.css'],
})
export class FormateurSupportCoursComponent implements OnInit {
  docs: SupportDoc[] = [];
  cycles: Cycle[] = [];
  isLoading = true;

  // Upload form
  showUpload = false;
  selectedCycleId: number | null = null;
  titre = '';
  file: File | null = null;
  fileName = '';
  isUploading = false;
  successMessage = '';
  errorMessage = '';

  // Delete state
  deletingId: number | null = null;

  constructor(
    public authService: AuthService,
    private api: ApiService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.isLoading = true;
    this.api.getSupportDocs().subscribe({
      next: (docs) => { this.docs = docs; this.isLoading = false; },
      error: () => { this.isLoading = false; },
    });
    this.api.getCycles().subscribe({
      next: (cycles) => { this.cycles = cycles; },
    });
  }

  get groupedByCycle(): { cycleId: number; theme: string; numAct: string; docs: SupportDoc[] }[] {
    const map = new Map<number, { cycleId: number; theme: string; numAct: string; docs: SupportDoc[] }>();
    for (const doc of this.docs) {
      if (!map.has(doc.cycle_id)) {
        map.set(doc.cycle_id, { cycleId: doc.cycle_id, theme: doc.cycle_theme, numAct: doc.num_act, docs: [] });
      }
      map.get(doc.cycle_id)!.docs.push(doc);
    }
    return Array.from(map.values());
  }

  onFileChange(event: Event): void {
    const f = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.file = f;
    this.fileName = f ? f.name : '';
  }

  upload(): void {
    if (!this.selectedCycleId || !this.titre.trim() || !this.file) {
      this.errorMessage = 'Veuillez remplir tous les champs et sélectionner un fichier.';
      return;
    }
    this.isUploading = true;
    this.errorMessage = '';
    this.api.uploadSupportDoc(this.selectedCycleId, this.titre.trim(), this.file).subscribe({
      next: (doc: SupportDoc) => {
        this.docs.unshift(doc);
        this.isUploading = false;
        this.successMessage = 'Document ajouté avec succès.';
        this.showUpload = false;
        this.resetForm();
        this.loadAll();
      },
      error: (err) => {
        this.isUploading = false;
        this.errorMessage = err?.error?.message || 'Erreur lors du téléversement.';
      },
    });
  }

  deleteDoc(doc: SupportDoc): void {
    this.deletingId = doc.id;
    this.api.deleteSupportDoc(doc.id).subscribe({
      next: () => {
        this.docs = this.docs.filter(d => d.id !== doc.id);
        this.deletingId = null;
      },
      error: () => { this.deletingId = null; },
    });
  }

  getFileIcon(url: string): string {
    const ext = url.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return 'fa-file-pdf';
    if (ext === 'doc' || ext === 'docx') return 'fa-file-word';
    if (ext === 'ppt' || ext === 'pptx') return 'fa-file-powerpoint';
    if (ext === 'xls' || ext === 'xlsx') return 'fa-file-excel';
    if (ext === 'zip') return 'fa-file-archive';
    return 'fa-file-alt';
  }

  resetForm(): void {
    this.titre = '';
    this.file = null;
    this.fileName = '';
    this.selectedCycleId = null;
    this.errorMessage = '';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
