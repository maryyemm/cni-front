import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { ApiService } from '../../../services/api';
import { CertificateService } from '../../../services/certificate.service';

interface ParticipantRow {
  id: number;
  nom_complet: string;
  email: string;
  telephone?: string;
  image?: string;
  cycle_id: number;
  cycle_theme: string;
  num_act: string;
  date_inscription: string;
}

@Component({
  selector: 'app-formateur-participants',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './participants.html',
  styleUrls: ['./participants.css'],
})
export class FormateurParticipantsComponent implements OnInit {
  rows: ParticipantRow[] = [];
  isLoading = true;
  selected: ParticipantRow | null = null;

  // Certificate modal
  showCertModal = false;
  certParticipant: ParticipantRow | null = null;
  certFormation: ParticipantRow | null = null;
  certTitre = '';
  certDescription = '';
  certFile: File | null = null;
  certFileName = '';
  certLoading = false;
  certSuccess = '';
  certError = '';
  issuedCerts = new Set<string>(); // key: `${userId}_${cycleId}`

  constructor(
    public authService: AuthService,
    private api: ApiService,
    private router: Router,
    private certificateService: CertificateService,
  ) {}

  ngOnInit(): void {
    this.api.getMesParticipants().subscribe({
      next: (data) => { this.rows = data; this.isLoading = false; },
      error: () => { this.isLoading = false; },
    });
  }

  get uniqueParticipants(): ParticipantRow[] {
    const seen = new Set<number>();
    return this.rows.filter(r => {
      if (seen.has(r.id)) return false;
      seen.add(r.id);
      return true;
    });
  }

  formationsOf(participantId: number): ParticipantRow[] {
    return this.rows.filter(r => r.id === participantId);
  }

  openDetail(row: ParticipantRow): void {
    this.selected = row;
  }

  closeDetail(): void {
    this.selected = null;
  }

  openCertModal(participant: ParticipantRow, formation: ParticipantRow): void {
    this.certParticipant = participant;
    this.certFormation = formation;
    this.certTitre = `Certificat de participation — ${formation.cycle_theme}`;
    this.certDescription = '';
    this.certFile = null;
    this.certFileName = '';
    this.certSuccess = '';
    this.certError = '';
    this.showCertModal = true;
  }

  closeCertModal(): void {
    this.showCertModal = false;
    this.certParticipant = null;
    this.certFormation = null;
    this.certFile = null;
    this.certFileName = '';
  }

  hasCert(userId: number, cycleId: number): boolean {
    return this.issuedCerts.has(`${userId}_${cycleId}`);
  }

  onCertFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] || null;
    if (!file) {
      this.certFile = null;
      this.certFileName = '';
      return;
    }

    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg'];
    if (!allowedTypes.includes(file.type)) {
      this.certError = 'Veuillez sélectionner un fichier PDF, PNG ou JPG.';
      this.certFile = null;
      this.certFileName = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      this.certError = 'Le fichier ne doit pas dépasser 10 Mo.';
      this.certFile = null;
      this.certFileName = '';
      return;
    }

    this.certError = '';
    this.certFile = file;
    this.certFileName = file.name;
  }

  submitCertificate(): void {
    if (!this.certParticipant || !this.certFormation || !this.certTitre.trim()) {
      this.certError = 'Le titre est requis.';
      return;
    }

    if (!this.certFile) {
      this.certError = 'Veuillez joindre un fichier PDF, PNG ou JPG.';
      return;
    }

    this.certLoading = true;
    this.certError = '';
    this.certSuccess = '';

    const currentUser = this.authService.getCurrentUser();
    const formateurId = currentUser?.id || 0;

    this.certificateService.issueCertificate({
      user_id: this.certParticipant.id,
      cycle_id: this.certFormation.cycle_id,
      formateur_id: formateurId,
      titre: this.certTitre,
      description: this.certDescription || undefined,
    }, this.certFile).subscribe({
      next: (res) => {
        this.certLoading = false;
        if (res.success) {
          this.issuedCerts.add(`${this.certParticipant!.id}_${this.certFormation!.cycle_id}`);
          this.certSuccess = 'Certificat envoyé avec succès !';
          setTimeout(() => this.closeCertModal(), 2000);
        } else {
          this.certError = res.message || 'Erreur lors de l\'envoi.';
        }
      },
      error: (err) => {
        this.certLoading = false;
        this.certError = err?.error?.message || 'Erreur lors de l\'envoi du certificat.';
      },
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}