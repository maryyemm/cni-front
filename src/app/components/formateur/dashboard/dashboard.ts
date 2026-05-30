import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth';
import { ApiService } from '../../../services/api';
import { Cycle } from '../../../models/index';
import { NotificationBellComponent } from '../../shared/notification-bell/notification-bell';

@Component({
  selector: 'app-formateur-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, NotificationBellComponent],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export class FormateurDashboardComponent implements OnInit {
  cycles: Cycle[] = [];
  isLoading = true;

  constructor(
    public authService: AuthService,
    private api: ApiService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.api.getCycles().subscribe({
      next: (cycles) => {
        this.cycles = cycles;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; },
    });
  }

  get totalFormations(): number { return this.cycles.length; }

  get activeFormations(): number {
    const today = new Date();
    return this.cycles.filter(c =>
      new Date(c.date_deb) <= today && new Date(c.date_fin) >= today
    ).length;
  }

  get upcomingFormations(): number {
    const today = new Date();
    return this.cycles.filter(c => new Date(c.date_deb) > today).length;
  }

  get lastFormations(): Cycle[] {
    return [...this.cycles]
      .sort((a, b) => new Date(b.date_deb).getTime() - new Date(a.date_deb).getTime())
      .slice(0, 4);
  }

  getStatus(cycle: Cycle): 'active' | 'upcoming' | 'ended' {
    if (cycle.statut === 'terminee') return 'ended';
    const today = new Date();
    const start = new Date(cycle.date_deb);
    const end   = new Date(cycle.date_fin);
    if (today < start) return 'upcoming';
    if (today > end)   return 'ended';
    return 'active';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
