import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { InscriptionService } from '../../../services/inscription.service';
import { CertificateService, Certificate } from '../../../services/certificate.service';
import { EnrolledCycleDetails } from '../../../models/index';
import { UserSidebarComponent } from '../shared/sidebar/sidebar';

interface EnrolledCycleView extends EnrolledCycleDetails {
  status: 'en-cours' | 'terminee';
  certificateAvailable: boolean;
  certificate?: Certificate;
}

@Component({
  selector: 'app-user-inscriptions',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, UserSidebarComponent],
  templateUrl: './inscriptions.html',
  styleUrls: ['./inscriptions.css'],
})
export class UserInscriptionsComponent implements OnInit {
  currentTab: 'en-cours' | 'terminees' | 'certificats' = 'en-cours';
  enrolledCycles: EnrolledCycleView[] = [];
  myCertificates: Certificate[] = [];
  loading = false;
  errorMessage = '';
  readonly progressCircumference = 2 * Math.PI * 52;
resource: any;

  constructor(
    public authService: AuthService,
    private inscriptionService: InscriptionService,
    private certificateService: CertificateService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadUserInscriptions();
  }

  loadUserInscriptions(): void {
    this.loading = true;
    this.errorMessage = '';

    this.inscriptionService.getMyInscriptionsDetail().subscribe({
      next: (cycles) => {
        this.certificateService.getMyPdfCertificates().subscribe({
          next: (certRes) => {
            this.myCertificates = certRes.certificates || [];
            this.enrolledCycles = cycles.map((cycle) => {
              const status = this.getCycleStatus(cycle);
              const certificate = this.myCertificates.find(c => c.cycle_id === cycle.id);
              return {
                ...cycle,
                status,
                certificateAvailable: !!certificate,
                certificate,
              };
            });
            this.loading = false;
          },
          error: () => {
            // Si l'API certificats échoue, on continue sans certificats
            this.enrolledCycles = cycles.map((cycle) => ({
              ...cycle,
              status: this.getCycleStatus(cycle),
              certificateAvailable: false,
            }));
            this.loading = false;
          },
        });
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || 'Erreur lors du chargement de vos inscriptions';
        this.loading = false;
      },
    });
  }

  getCycleStatus(cycle: EnrolledCycleDetails): 'en-cours' | 'terminee' {
    if (cycle.statut === 'terminee') return 'terminee';
    const fin = new Date(cycle.date_fin);
    const today = new Date();
    return today > fin ? 'terminee' : 'en-cours';
  }

  get filteredCycles(): EnrolledCycleView[] {
    if (this.currentTab === 'en-cours') return this.enrolledCycles.filter(c => c.status === 'en-cours');
    if (this.currentTab === 'terminees') return this.enrolledCycles.filter(c => c.status === 'terminee');
    return this.enrolledCycles.filter(c => c.certificateAvailable);
  }

  get inProgressCount(): number { return this.enrolledCycles.filter(c => c.status === 'en-cours').length; }
  get completedCount(): number { return this.enrolledCycles.filter(c => c.status === 'terminee').length; }
  get certificatesCount(): number { return this.enrolledCycles.filter(c => c.certificateAvailable).length; }
  get totalHours(): number { return this.enrolledCycles.reduce((acc, c) => acc + c.modules_total * 2, 0); }

  switchTab(tab: 'en-cours' | 'terminees' | 'certificats'): void { this.currentTab = tab; }

  getProgressOffset(progressPercent: number): number {
    return this.progressCircumference - (Math.max(0, Math.min(100, progressPercent)) / 100) * this.progressCircumference;
  }

  getResourceCount(cycle: EnrolledCycleView): number {
    return cycle.modules.reduce((acc, m) => acc + m.resources.length, 0);
  }

  getDurationDays(cycle: EnrolledCycleView): number {
    const start = new Date(cycle.date_deb);
    const end = new Date(cycle.date_fin);
    return Math.max(0, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  }

  getModulesRemaining(cycle: EnrolledCycleView): number {
    return Math.max(0, cycle.modules_total - cycle.modules_completed);
  }

  getStatusLabel(cycle: EnrolledCycleView): string {
    return cycle.status === 'terminee' ? 'Terminée' : 'En cours';
  }

  private openCertificateBlob(blob: Blob, fileName: string, openInNewTab = false): void {
    const url = window.URL.createObjectURL(blob);

    if (openInNewTab) {
      window.open(url, '_blank');
    } else {
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
    }

    setTimeout(() => window.URL.revokeObjectURL(url), 10000);
  }

  downloadCertificate(cert: Certificate): void {
    this.certificateService.downloadCertificate(cert.id).subscribe({
      next: (blob) => this.openCertificateBlob(blob, `${cert.titre}.pdf`, false),
      error: () => {},
    });
  }

  viewCertificate(cert: Certificate): void {
    this.certificateService.downloadCertificate(cert.id).subscribe({
      next: (blob) => this.openCertificateBlob(blob, `${cert.titre}.pdf`, true),
      error: () => {},
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}