import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '../../../pipes/translate.pipe';

import { ApiService } from '../../../services/api';
import { AuthService } from '../../../services/auth';
import { CertificateService, Certificate } from '../../../services/certificate.service';

import { AdminEtudiant } from '../../../models/index';

@Component({
  selector: 'app-admin-etudiants',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './etudiants.html',
  styleUrls: ['./etudiants.css'],
})
export class AdminEtudiantsComponent implements OnInit {

  etudiants: AdminEtudiant[] = [];

  loading = false;

  errorMessage = '';

  successMessage = '';

  selectedEtudiant: AdminEtudiant | null = null;

  certificates: Certificate[] = [];

  certificatesLoading = false;

  editingEtudiant: AdminEtudiant | null = null;

  editForm = {
    nom_complet: '',
    email: '',
    telephone: ''
  };

  editImageFile: File | null = null;

  editImagePreview: string | null = null;

  saving = false;

  deletingEtudiant: AdminEtudiant | null = null;

  deleting = false;

  // CERTIFICAT
  certificateDescription: any = '';

  selectedParticipant: any = null;

  isModalOpen: boolean = false;

  selectedUser: any;

  selectedFormation: any;

  certifTitre: string = '';

  certifDesc: string = '';
  private _e: AdminEtudiant | undefined;
  public get e(): AdminEtudiant | undefined {
    return this._e;
  }
  public set e(value: AdminEtudiant | undefined) {
    this._e = value;
  }

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private router: Router,
    private certificateService: CertificateService,
  ) {}

  ngOnInit(): void {
    this.loadEtudiants();
  }

  loadEtudiants(): void {

    this.loading = true;

    this.errorMessage = '';

    this.api.getEtudiants().subscribe({

      next: (rows) => {

        this.etudiants = rows;

        this.loading = false;
      },

      error: (err) => {

        this.errorMessage =
          err?.error?.message ||
          'Erreur lors du chargement';

        this.loading = false;
      },
    });
  }

  // DETAIL
  openDetail(e: AdminEtudiant): void {

    this.selectedEtudiant = e;

    this.certificates = [];

    this.certificatesLoading = true;

    this.certificateService.getStudentCertificates(e.id).subscribe({

      next: (res) => {

        const payload = res?.certificates ?? res?.data ?? res;
        this.certificates = Array.isArray(payload) ? payload : [];

        this.certificatesLoading = false;
      },

      error: () => {

        this.certificatesLoading = false;
      },
    });
  }

  closeDetail(): void {

    this.selectedEtudiant = null;

    this.certificates = [];
  }

  // DOWNLOAD CERTIFICATE
  downloadCertificate(cert: Certificate): void {

    this.certificateService.downloadCertificate(cert.id).subscribe({

      next: (blob: Blob) => {

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');

        a.href = url;

        a.download = `${cert.titre}.pdf`;

        a.click();

        window.URL.revokeObjectURL(url);
      },

      error: () => {

        this.errorMessage =
          'Erreur lors du téléchargement du certificat.';
      },
    });
  }

  // EDIT
  openEdit(e: AdminEtudiant): void {

    this.editingEtudiant = e;

    this.editForm = {
      nom_complet: e.nom_complet,
      email: e.email,
      telephone: e.telephone || ''
    };

    this.editImagePreview = e.image || null;

    this.editImageFile = null;
  }

  closeEdit(): void {

    this.editingEtudiant = null;
  }

  onEditImageChange(event: Event): void {

    const file =
      (event.target as HTMLInputElement).files?.[0];

    if (!file) return;

    this.editImageFile = file;

    const reader = new FileReader();

    reader.onload = () => {

      this.editImagePreview = reader.result as string;
    };

    reader.readAsDataURL(file);
  }

  saveEdit(): void {

    if (!this.editingEtudiant) return;

    this.saving = true;

    const fd = new FormData();

    fd.append('nom_complet', this.editForm.nom_complet);

    fd.append('email', this.editForm.email);

    fd.append('telephone', this.editForm.telephone);

    if (this.editImageFile) {

      fd.append('image', this.editImageFile);
    }

    this.api.updateEtudiant(
      this.editingEtudiant.id,
      fd
    ).subscribe({

      next: ({ etudiant }) => {

        const idx =
          this.etudiants.findIndex(
            e => e.id === etudiant.id
          );

        if (idx !== -1) {

          this.etudiants[idx] = {
            ...this.etudiants[idx],
            ...etudiant
          };
        }

        this.saving = false;

        this.editingEtudiant = null;

        this.successMessage =
          'Étudiant mis à jour avec succès.';

        setTimeout(() => {

          this.successMessage = '';

        }, 3000);
      },

      error: (err) => {

        this.errorMessage =
          err?.error?.message ||
          'Erreur lors de la mise à jour';

        this.saving = false;
      },
    });
  }

  // DELETE
  openDelete(e: AdminEtudiant): void {

    this.deletingEtudiant = e;
  }

  closeDelete(): void {

    this.deletingEtudiant = null;
  }

  confirmDelete(): void {

    if (!this.deletingEtudiant) return;

    this.deleting = true;

    this.api.deleteEtudiant(
      this.deletingEtudiant.id
    ).subscribe({

      next: () => {

        this.etudiants =
          this.etudiants.filter(
            e => e.id !== this.deletingEtudiant!.id
          );

        this.deleting = false;

        this.deletingEtudiant = null;

        this.successMessage =
          'Étudiant supprimé avec succès.';

        setTimeout(() => {

          this.successMessage = '';

        }, 3000);
      },

      error: (err) => {

        this.errorMessage =
          err?.error?.message ||
          'Erreur lors de la suppression';

        this.deleting = false;
      },
    });
  }

  // CERTIFICATE MODAL
  openCertificateModal(etudiant: AdminEtudiant): void {

    this.selectedParticipant = etudiant;

    this.isModalOpen = true;

    this.certifTitre = '';

    this.certifDesc = '';
  }

  closeModal(): void {

    this.isModalOpen = false;
  }

  fermerModal(): void {

    this.isModalOpen = false;
  }

  submitCertificate(): void {

    if (!this.certifTitre || this.certifTitre.trim() === '') {

      this.errorMessage =
        'Le titre du certificat est obligatoire';

      return;
    }

    const data = {
      user_id: this.selectedParticipant?.id,
      cycle_id: this.selectedFormation?.id ?? 0,
      titre: this.certifTitre,
      description: this.certifDesc
    };

    this.certificateService
      .issueCertificate(data as any)
      .subscribe({

        next: () => {

          this.successMessage =
            'Certificat envoyé avec succès';

          this.isModalOpen = false;

          this.certifTitre = '';

          this.certifDesc = '';

          setTimeout(() => {

            this.successMessage = '';

          }, 3000);
        },

        error: (err: { error: { message: string; }; }) => {

          console.error(err);

          this.errorMessage =
            err?.error?.message ||
            'Erreur lors de l’envoi du certificat';
        }
      });
  }

  envoyerCertificat(): void {

    this.submitCertificate();
  }

  logout(): void {

    this.authService.logout();

    this.router.navigate(['/login']);
  }
}
