import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../services/auth';
import { CycleService } from '../../../services/cycle.service';
import { InscriptionService } from '../../../services/inscription.service';
import { Cycle } from '../../../models/index';
import { UserSidebarComponent } from '../shared/sidebar/sidebar';

@Component({
  selector: 'app-user-formations',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule, UserSidebarComponent],
  templateUrl: './formations.html',
  styleUrls: ['./formations.css'],
})
export class UserFormationsComponent implements OnInit {
  cycles: Cycle[] = [];
  filtered: Cycle[] = [];
  enrolledIds = new Set<number>();
  enrollingId: number | null = null;

  searchTerm = '';
  selectedStatut = '';
  isLoading = true;
  errorMessage = '';

  constructor(
    public authService: AuthService,
    private cycleService: CycleService,
    private inscriptionService: InscriptionService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    forkJoin({
      cycles: this.cycleService.getAll(),
      inscriptions: this.inscriptionService.getMyInscriptions(),
    }).subscribe({
      next: ({ cycles, inscriptions }) => {
        this.cycles = cycles;
        inscriptions.forEach(c => this.enrolledIds.add(c.id));
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; },
    });
  }

  applyFilters(): void {
    const term = this.searchTerm.toLowerCase();
    this.filtered = this.cycles.filter(c => {
      const matchSearch = !term ||
        c.theme.toLowerCase().includes(term) ||
        c.num_act.toLowerCase().includes(term) ||
        (c.for1 || '').toLowerCase().includes(term) ||
        (c.for2 || '').toLowerCase().includes(term) ||
        (c.for3 || '').toLowerCase().includes(term);

      const status = this.getStatus(c);
      const matchStatut = !this.selectedStatut || status === this.selectedStatut;

      return matchSearch && matchStatut;
    });
  }

  getStatus(c: Cycle): 'active' | 'upcoming' | 'terminee' {
    if (c.statut === 'terminee') return 'terminee';
    const today = new Date();
    if (new Date(c.date_deb) > today) return 'upcoming';
    if (new Date(c.date_fin) < today) return 'terminee';
    return 'active';
  }

  getStatusLabel(c: Cycle): string {
    const s = this.getStatus(c);
    if (s === 'active')   return 'En cours';
    if (s === 'upcoming') return 'À venir';
    return 'Terminée';
  }

  getFormateurs(c: Cycle): string {
    return [c.for1, c.for2, c.for3].filter(Boolean).join(', ');
  }

  getDuration(c: Cycle): string {
    const days = Math.ceil(Math.abs(new Date(c.date_fin).getTime() - new Date(c.date_deb).getTime()) / 86400000);
    const weeks = Math.ceil(days / 7);
    return weeks <= 1 ? `${days} jour(s)` : `${weeks} semaine(s)`;
  }

  isEnrolled(c: Cycle): boolean {
    return this.enrolledIds.has(c.id);
  }

  enroll(c: Cycle): void {
    const user = this.authService.getCurrentUser();
    if (!user?.id) { this.router.navigate(['/login']); return; }
    if (this.getStatus(c) === 'terminee') return;

    this.enrollingId = c.id;
    this.inscriptionService.enroll(c.id).subscribe({
      next: () => {
        this.enrolledIds.add(c.id);
        this.enrollingId = null;
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || "Erreur lors de l'inscription.";
        this.enrollingId = null;
        setTimeout(() => this.errorMessage = '', 4000);
      },
    });
  }

  unenroll(c: Cycle): void {
    const user = this.authService.getCurrentUser();
    if (!user?.id) return;
    this.enrollingId = c.id;
    this.inscriptionService.unenroll(c.id).subscribe({
      next: () => {
        this.enrolledIds.delete(c.id);
        this.enrollingId = null;
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || "Erreur lors de la désinscription.";
        this.enrollingId = null;
        setTimeout(() => this.errorMessage = '', 4000);
      },
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatut = '';
    this.applyFilters();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
