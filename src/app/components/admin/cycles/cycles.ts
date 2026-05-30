import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Cycle, CycleParticipant, FormationModule, ParticipantModuleNote } from '../../../models/index';
import { AuthService } from '../../../services/auth';
import { CycleService } from '../../../services/cycle.service';
import { ApiService } from '../../../services/api';
import { TranslationService } from '../../../services/translation.service';
import { TranslatePipe } from '../../../pipes/translate.pipe';
import { LanguageSwitcherComponent } from '../../shared/language-switcher/language-switcher.component';

@Component({
  selector: 'app-admin-cycles',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    TranslatePipe,
    LanguageSwitcherComponent,
  ],
  templateUrl: './cycles.html',
  styleUrls: ['./cycles.css'],
})
export class AdminCyclesComponent implements OnInit {
  cycles: Cycle[] = [];
  loading: boolean = false;
  errorMessage: string = '';
  selectedCycle: Cycle | null = null;
  detailLoading: boolean = false;
  detailError: string = '';
  modules: FormationModule[] = [];
  participants: CycleParticipant[] = [];
  notes: ParticipantModuleNote[] = [];

  constructor(
    private authService: AuthService,
    private cycleService: CycleService,
    private api: ApiService,
    public translationService: TranslationService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.loadCycles();
  }

  loadCycles() {
    this.loading = true;
    this.errorMessage = '';
    this.cycleService.getAll().subscribe({
      next: (data) => {
        this.cycles = data;
        if (this.selectedCycle) {
          const found = this.cycles.find((c) => c.id === this.selectedCycle?.id);
          this.selectedCycle = found || null;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading cycles:', error);
        this.errorMessage = 'Erreur lors du chargement des cycles';
        this.loading = false;
      },
    });
  }

  selectCycle(cycle: Cycle): void {
    this.selectedCycle = cycle;
    this.loadCycleDetails(cycle.id);
  }

  private loadCycleDetails(cycleId: number): void {
    this.detailLoading = true;
    this.detailError = '';
    this.modules = [];
    this.participants = [];
    this.notes = [];

    forkJoin({
      modules: this.api.getModulesByCycle(cycleId),
      participantsNotes: this.api.getCycleParticipantsWithNotes(cycleId),
    }).subscribe({
      next: ({ modules, participantsNotes }) => {
        this.modules = modules || [];
        this.participants = participantsNotes?.participants || [];
        this.notes = participantsNotes?.notes || [];
        this.detailLoading = false;

        setTimeout(() => {
          const detailsSection = document.querySelector('.details-section');
          detailsSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
      },
      error: () => {
        this.detailError = 'Impossible de charger les détails de cette formation';
        this.detailLoading = false;
      },
    });
  }

  get completedModulesCount(): number {
    return this.modules.filter((m) => !!m.is_terminee).length;
  }

  get totalResourcesCount(): number {
    return this.modules.reduce((acc, m) => acc + (m.resources?.length || 0), 0);
  }

  get completionPercent(): number {
    if (this.modules.length === 0) return 0;
    return Math.round((this.completedModulesCount / this.modules.length) * 100);
  }

  getParticipantNote(moduleId: number, participantId: number): number | null {
    const note = this.notes.find((n) => n.module_id === moduleId && n.user_id === participantId);
    return note ? Number(note.note) : null;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
