import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth';
import { InscriptionService } from '../../../services/inscription.service';
import { CycleService } from '../../../services/cycle.service';
import { Cycle, EnrolledCycleDetails } from '../../../models/index';
import { UserSidebarComponent } from '../shared/sidebar/sidebar';
import { NotificationBellComponent } from '../../shared/notification-bell/notification-bell';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, UserSidebarComponent, NotificationBellComponent],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export class UserDashboardComponent implements OnInit {
  enrolledCycles: EnrolledCycleDetails[] = [];
  allCycles: Cycle[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    public authService: AuthService,
    private inscriptionService: InscriptionService,
    private cycleService: CycleService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.loading = true;
    this.errorMessage = '';

    this.inscriptionService.getMyInscriptionsDetail().subscribe({
      next: (cycles) => { this.enrolledCycles = cycles; },
      error: () => { this.errorMessage = 'Erreur lors du chargement des données'; },
    });

    this.cycleService.getAll().subscribe({
      next: (cycles) => { this.allCycles = cycles; this.loading = false; },
      error: () => { this.errorMessage = 'Erreur lors du chargement des formations'; this.loading = false; },
    });
  }

  get enrolledCount(): number {
    return this.enrolledCycles.length;
  }

  get inProgressCycles(): EnrolledCycleDetails[] {
    const today = new Date();
    return this.enrolledCycles.filter((c) => new Date(c.date_fin) >= today);
  }

  get inProgressCount(): number {
    return this.inProgressCycles.length;
  }

  get completedCount(): number {
    const today = new Date();
    return this.enrolledCycles.filter((c) => new Date(c.date_fin) < today).length;
  }

  get notEnrolledCycles(): Cycle[] {
    const enrolledIds = new Set(this.enrolledCycles.map((c) => c.id));
    return this.allCycles.filter((c) => !enrolledIds.has(c.id));
  }

  get overallAverage(): number | null {
    const notes = this.enrolledCycles
      .filter((c) => c.note_moyenne !== null && c.note_moyenne !== undefined)
      .map((c) => c.note_moyenne as number);
    if (notes.length === 0) return null;
    return Math.round((notes.reduce((a, b) => a + b, 0) / notes.length) * 10) / 10;
  }

  get recentCycles(): EnrolledCycleDetails[] {
    return this.enrolledCycles.slice(0, 4);
  }

  get inProgressProgressWidth(): number {
    return this.enrolledCount > 0 ? Math.round((this.inProgressCount / this.enrolledCount) * 100) : 0;
  }

  get completedProgressWidth(): number {
    return this.enrolledCount > 0 ? Math.round((this.completedCount / this.enrolledCount) * 100) : 0;
  }

  get enrolledProgressWidth(): number {
    return this.allCycles.length > 0 ? Math.round((this.enrolledCount / this.allCycles.length) * 100) : 0;
  }

  getFormateurNames(cycle: Cycle): string {
    const names = [cycle.for1, cycle.for2, cycle.for3].filter(Boolean);
    return names.length > 0 ? names.join(', ') : 'Non assigné';
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
