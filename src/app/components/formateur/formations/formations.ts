import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { firstValueFrom, forkJoin } from 'rxjs';
import { ApiService } from '../../../services/api';
import { AuthService } from '../../../services/auth';
import { Cycle, CycleParticipant, FormationModule, Formateur, ModuleResource, ParticipantModuleNote } from '../../../models/index';

type Mode = 'list' | 'create' | 'edit' | 'detail';
interface DraftModuleResource {
  tempId: number;
  titre: string;
  file: File;
}

interface DraftModule {
  tempId: number;
  titre: string;
  description: string;
  ordre: number;
  is_terminee: boolean;
  note_moyenne: number | null;
  resources: DraftModuleResource[];
}

@Component({
  selector: 'app-formateur-formations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './formations.html',
  styleUrls: ['./formations.css'],
})
export class FormateurFormationsComponent implements OnInit {
  cycles: Cycle[] = [];
  formateursList: Formateur[] = [];
  form: FormGroup;
  mode: Mode = 'list';
  selectedCycle: Cycle | null = null;
  deleteTarget: Cycle | null = null;
  imageFile: File | null = null;
  imagePreview: string | null = null;

  isLoading = false;
  isSubmitting = false;
  isDeleting = false;
  isModulesLoading = false;
  isModuleSubmitting = false;
  successMessage = '';
  errorMessage = '';
  moduleSuccessMessage = '';
  moduleErrorMessage = '';

  // Validation status
  currentStatut: 'pending' | 'validated' | 'rejected' | null = null;

  createModuleForm: FormGroup;
  draftModules: DraftModule[] = [];
  draftResourceTitles: Record<number, string> = {};
  draftResourceFiles: Record<number, File | null> = {};
  private draftModuleCounter = 1;
  private draftResourceCounter = 1;

  modules: FormationModule[] = [];
  moduleForm: FormGroup;
  editingModuleId: number | null = null;
  resourceTitles: Record<number, string> = {};
  resourceFiles: Record<number, File | null> = {};

  participantsLoading = false;
  participantsErrorMessage = '';
  participantsSuccessMessage = '';
  cycleParticipants: CycleParticipant[] = [];
  selectedParticipantId: number | null = null;
  participantNotesByKey: Record<string, number> = {};
  participantNoteDraftByKey: Record<string, number | ''> = {};
  savingNoteKey: string | null = null;

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    public authService: AuthService,
    private router: Router,
  ) {
    this.form = this.fb.group({
      num_act:  ['', Validators.required],
      theme:    ['', Validators.required],
      date_deb: ['', Validators.required],
      date_fin: ['', Validators.required],
      num_salle:['', Validators.required],
      for1: [''],
      for2: [''],
      for3: [''],
    });
    this.moduleForm = this.fb.group({
      titre: ['', Validators.required],
      description: [''],
      ordre: [1, [Validators.required, Validators.min(1)]],
      note_moyenne: [''],
      is_terminee: [false],
    });
    this.createModuleForm = this.fb.group({
      titre: ['', Validators.required],
      description: [''],
      ordre: [1, [Validators.required, Validators.min(1)]],
      note_moyenne: [''],
      is_terminee: [false],
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    forkJoin({
      cycles: this.api.getCycles(),
      formateurs: this.api.getFormateurs(),
      profile: this.api.getProfile(),
    }).subscribe({
      next: ({ cycles, formateurs, profile }) => {
        this.cycles = cycles;
        this.formateursList = formateurs;
        this.currentStatut = (profile as any).statut || 'pending';
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; },
    });
  }

  get isValidated(): boolean {
    return this.currentStatut === 'validated';
  }

  openCreate(): void {
    this.form.reset();
    this.form.patchValue({
      for1: '',
      for2: '',
      for3: '',
    });
    this.imageFile = null;
    this.imagePreview = null;
    this.resetDraftModules();
    this.successMessage = '';
    this.errorMessage = '';
    this.mode = 'create';
  }

  onImageChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.imageFile = file;
    if (file) {
      const reader = new FileReader();
      reader.onload = () => (this.imagePreview = reader.result as string);
      reader.readAsDataURL(file);
    } else {
      this.imagePreview = null;
    }
  }

  openEdit(cycle: Cycle): void {
    this.selectedCycle = cycle;
    this.imageFile = null;
    this.imagePreview = cycle.image || null;
    this.successMessage = '';
    this.errorMessage = '';
    this.form.patchValue({
      num_act:   cycle.num_act,
      theme:     cycle.theme,
      date_deb:  cycle.date_deb?.toString().slice(0, 10),
      date_fin:  cycle.date_fin?.toString().slice(0, 10),
      num_salle: cycle.num_salle,
      for1:      cycle.for1 || '',
      for2:      cycle.for2 || '',
      for3:      cycle.for3 || '',
    });
    this.mode = 'edit';
  }

  openDetail(cycle: Cycle): void {
    this.selectedCycle = cycle;
    this.successMessage = '';
    this.errorMessage = '';
    this.resetModuleEditor();
    this.mode = 'detail';
    this.loadModules();
    this.loadParticipantsAndNotes();
  }

  close(): void {
    this.mode = 'list';
    this.selectedCycle = null;
    this.successMessage = '';
    this.errorMessage = '';
    this.resetModuleEditor();
    this.resetParticipantsPanel();
  }

  askDelete(cycle: Cycle): void {
    this.deleteTarget = cycle;
  }

  cancelDelete(): void {
    this.deleteTarget = null;
  }

  confirmDelete(): void {
    if (!this.deleteTarget?.id) return;
    this.isDeleting = true;
    this.api.deleteCycle(this.deleteTarget.id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.deleteTarget = null;
        this.loadData();
      },
      error: () => { this.isDeleting = false; },
    });
  }

  async submit(): Promise<void> {
    if (this.form.invalid) return;
    this.isSubmitting = true;
    this.errorMessage = '';

    const payload = this.form.value;

    const isUpdate = !!this.selectedCycle?.id;
    const request = isUpdate
      ? this.api.updateCycle(this.selectedCycle!.id, payload, this.imageFile)
      : this.api.createCycle(payload, this.imageFile);

    try {
      const response: any = await firstValueFrom(request);

      if (isUpdate) {
        this.successMessage = 'Formation mise à jour avec succès.';
        this.mode = 'list';
        this.selectedCycle = null;
        this.loadData();
        return;
      }

      const createdCycleId = Number(response?.id);
      if (!createdCycleId) {
        this.successMessage = 'Formation créée avec succès.';
        this.loadData();
        return;
      }

      let importSummary = '';
      let importError = '';
      if (this.draftModules.length > 0) {
        try {
          const totalDraftModules = this.draftModules.length;
          await this.importDraftModules(createdCycleId);
          importSummary = `${totalDraftModules} module(s) ajouté(s) automatiquement.`;
        } catch (e: any) {
          importError = e?.error?.message || e?.message || 'Formation créée, mais impossible d’importer tous les modules.';
        }
      }

      try {
        const cycle = await firstValueFrom(this.api.getCycleById(createdCycleId));
        this.openDetail(cycle);
        if (importSummary) {
          this.moduleSuccessMessage = importSummary;
        }
        if (importError) {
          this.moduleErrorMessage = importError;
        }
      } catch {
        if (importError) {
          this.errorMessage = importError;
        }
        this.loadData();
      }
    } catch (err: any) {
      this.errorMessage = err?.error?.message || err?.message || 'Une erreur est survenue.';
    } finally {
      this.isSubmitting = false;
    }
  }

  getStatus(cycle: Cycle): 'active' | 'upcoming' | 'terminee' {
    if (cycle.statut === 'terminee') return 'terminee';
    const today = new Date();
    const start = new Date(cycle.date_deb);
    const end   = new Date(cycle.date_fin);
    if (today < start) return 'upcoming';
    if (today > end)   return 'terminee';
    return 'active';
  }

  marquerTerminee(cycle: Cycle): void {
    if (!cycle.id) return;
    this.api.marquerCycleTerminee(cycle.id).subscribe({
      next: () => {
        cycle.statut = 'terminee';
        this.successMessage = 'Formation marquée comme terminée.';
        this.moduleSuccessMessage = 'Formation marquée comme terminée.';
        this.loadData();
      },
      error: (err) => {
        const message = err?.error?.message || 'Impossible de marquer cette formation comme terminée.';
        this.errorMessage = message;
        this.moduleErrorMessage = message;
      },
    });
  }

  addDraftModule(): void {
    if (this.createModuleForm.invalid) return;
    const raw = this.createModuleForm.value;
    const newModule: DraftModule = {
      tempId: this.draftModuleCounter++,
      titre: String(raw.titre).trim(),
      description: raw.description ? String(raw.description).trim() : '',
      ordre: Number(raw.ordre) || 1,
      is_terminee: !!raw.is_terminee,
      note_moyenne:
        raw.note_moyenne === '' || raw.note_moyenne === null || raw.note_moyenne === undefined
          ? null
          : Number(raw.note_moyenne),
      resources: [],
    };

    this.draftModules = [...this.draftModules, newModule].sort((a, b) => a.ordre - b.ordre || a.tempId - b.tempId);
    this.createModuleForm.reset({
      titre: '',
      description: '',
      ordre: this.draftModules.length + 1,
      note_moyenne: '',
      is_terminee: false,
    });
  }

  removeDraftModule(moduleTempId: number): void {
    this.draftModules = this.draftModules.filter((m) => m.tempId !== moduleTempId);
    delete this.draftResourceTitles[moduleTempId];
    delete this.draftResourceFiles[moduleTempId];
    this.createModuleForm.patchValue({ ordre: this.draftModules.length + 1 });
  }

  toggleDraftModuleTerminee(moduleTempId: number): void {
    this.draftModules = this.draftModules.map((m) =>
      m.tempId === moduleTempId ? { ...m, is_terminee: !m.is_terminee } : m,
    );
  }

  onDraftResourceFileChange(moduleTempId: number, event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0] || null;
    this.draftResourceFiles[moduleTempId] = file;
    if (file && !this.draftResourceTitles[moduleTempId]) {
      this.draftResourceTitles[moduleTempId] = file.name;
    }
  }

  addDraftResource(moduleTempId: number): void {
    const file = this.draftResourceFiles[moduleTempId];
    const title = (this.draftResourceTitles[moduleTempId] || '').trim();
    if (!file || !title) {
      this.errorMessage = 'Sélectionnez un fichier et un titre pour la ressource du module.';
      return;
    }

    this.errorMessage = '';
    const resource: DraftModuleResource = {
      tempId: this.draftResourceCounter++,
      titre: title,
      file,
    };

    this.draftModules = this.draftModules.map((m) =>
      m.tempId === moduleTempId
        ? { ...m, resources: [...m.resources, resource] }
        : m,
    );
    this.draftResourceTitles[moduleTempId] = '';
    this.draftResourceFiles[moduleTempId] = null;
  }

  removeDraftResource(moduleTempId: number, resourceTempId: number): void {
    this.draftModules = this.draftModules.map((m) =>
      m.tempId === moduleTempId
        ? { ...m, resources: m.resources.filter((r) => r.tempId !== resourceTempId) }
        : m,
    );
  }

  private resetModuleEditor(): void {
    this.modules = [];
    this.editingModuleId = null;
    this.moduleForm.reset({
      titre: '',
      description: '',
      ordre: 1,
      note_moyenne: '',
      is_terminee: false,
    });
    this.resourceTitles = {};
    this.resourceFiles = {};
    this.moduleSuccessMessage = '';
    this.moduleErrorMessage = '';
  }

  private resetParticipantsPanel(): void {
    this.participantsLoading = false;
    this.participantsErrorMessage = '';
    this.participantsSuccessMessage = '';
    this.cycleParticipants = [];
    this.selectedParticipantId = null;
    this.participantNotesByKey = {};
    this.participantNoteDraftByKey = {};
    this.savingNoteKey = null;
  }

  private resetDraftModules(): void {
    this.draftModules = [];
    this.draftResourceTitles = {};
    this.draftResourceFiles = {};
    this.draftModuleCounter = 1;
    this.draftResourceCounter = 1;
    this.createModuleForm.reset({
      titre: '',
      description: '',
      ordre: 1,
      note_moyenne: '',
      is_terminee: false,
    });
  }

  private async importDraftModules(cycleId: number): Promise<void> {
    const orderedDrafts = [...this.draftModules].sort((a, b) => a.ordre - b.ordre || a.tempId - b.tempId);

    for (const module of orderedDrafts) {
      try {
        const created = await firstValueFrom(this.api.createModule({
          cycle_id: cycleId,
          titre: module.titre,
          description: module.description,
          ordre: module.ordre,
          is_terminee: module.is_terminee,
          note_moyenne: module.note_moyenne,
        }));

        for (const resource of module.resources) {
          await firstValueFrom(this.api.uploadModuleResource(created.id, resource.titre, resource.file));
        }
      } catch {
        throw new Error(`Erreur lors de l’import du module "${module.titre}".`);
      }
    }
  }

  loadModules(): void {
    if (!this.selectedCycle?.id) return;
    this.isModulesLoading = true;
    this.moduleErrorMessage = '';
    this.api.getModulesByCycle(this.selectedCycle.id).subscribe({
      next: (modules) => {
        this.modules = modules;
        if (!this.editingModuleId) {
          this.moduleForm.patchValue({ ordre: modules.length + 1 });
        }
        if (this.mode === 'detail' && this.selectedCycle?.id) {
          this.loadParticipantsAndNotes();
        }
        this.isModulesLoading = false;
      },
      error: (err) => {
        this.moduleErrorMessage = err?.error?.message || 'Impossible de charger les modules.';
        this.isModulesLoading = false;
      },
    });
  }

  startEditModule(module: FormationModule): void {
    this.editingModuleId = module.id;
    this.moduleForm.patchValue({
      titre: module.titre,
      description: module.description || '',
      ordre: module.ordre,
      note_moyenne: module.note_moyenne ?? '',
      is_terminee: module.is_terminee,
    });
  }

  cancelEditModule(): void {
    this.editingModuleId = null;
    this.moduleForm.reset({
      titre: '',
      description: '',
      ordre: this.modules.length + 1,
      note_moyenne: '',
      is_terminee: false,
    });
  }

  submitModule(): void {
    if (!this.selectedCycle?.id || this.moduleForm.invalid) return;
    this.isModuleSubmitting = true;
    this.moduleErrorMessage = '';
    this.moduleSuccessMessage = '';

    const raw = this.moduleForm.value;
    const payload = {
      titre: raw.titre,
      description: raw.description || '',
      ordre: Number(raw.ordre) || 1,
      is_terminee: !!raw.is_terminee,
      note_moyenne:
        raw.note_moyenne === '' || raw.note_moyenne === null || raw.note_moyenne === undefined
          ? null
          : Number(raw.note_moyenne),
    };

    const request = this.editingModuleId
      ? this.api.updateModule(this.editingModuleId, payload)
      : this.api.createModule({
          cycle_id: this.selectedCycle.id,
          ...payload,
        });

    request.subscribe({
      next: () => {
        this.isModuleSubmitting = false;
        this.moduleSuccessMessage = this.editingModuleId
          ? 'Module mis à jour.'
          : 'Module ajouté.';
        this.cancelEditModule();
        this.loadModules();
      },
      error: (err) => {
        this.isModuleSubmitting = false;
        this.moduleErrorMessage = err?.error?.message || 'Erreur lors de l’enregistrement du module.';
      },
    });
  }

  toggleModuleTerminee(module: FormationModule): void {
    this.api.updateModule(module.id, { is_terminee: !module.is_terminee }).subscribe({
      next: () => this.loadModules(),
      error: (err) => {
        this.moduleErrorMessage = err?.error?.message || 'Impossible de modifier l’état du module.';
      },
    });
  }

  deleteModule(module: FormationModule): void {
    this.api.deleteModule(module.id).subscribe({
      next: () => {
        this.moduleSuccessMessage = 'Module supprimé.';
        this.loadModules();
      },
      error: (err) => {
        this.moduleErrorMessage = err?.error?.message || 'Impossible de supprimer le module.';
      },
    });
  }

  onResourceFileChange(moduleId: number, event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0] || null;
    this.resourceFiles[moduleId] = file;
    if (file && !this.resourceTitles[moduleId]) {
      this.resourceTitles[moduleId] = file.name;
    }
  }

  uploadResource(module: FormationModule): void {
    const file = this.resourceFiles[module.id];
    const title = (this.resourceTitles[module.id] || '').trim();
    if (!file || !title) {
      this.moduleErrorMessage = 'Sélectionnez un fichier et un titre pour la ressource.';
      return;
    }

    this.api.uploadModuleResource(module.id, title, file).subscribe({
      next: () => {
        this.moduleSuccessMessage = 'Ressource ajoutée.';
        this.resourceFiles[module.id] = null;
        this.resourceTitles[module.id] = '';
        this.loadModules();
      },
      error: (err) => {
        this.moduleErrorMessage = err?.error?.message || 'Impossible d’ajouter la ressource.';
      },
    });
  }

  deleteResource(resource: ModuleResource): void {
    this.api.deleteModuleResource(resource.id).subscribe({
      next: () => {
        this.moduleSuccessMessage = 'Ressource supprimée.';
        this.loadModules();
      },
      error: (err) => {
        this.moduleErrorMessage = err?.error?.message || 'Impossible de supprimer la ressource.';
      },
    });
  }

  loadParticipantsAndNotes(): void {
    if (!this.selectedCycle?.id) return;
    this.participantsLoading = true;
    this.participantsErrorMessage = '';
    this.participantsSuccessMessage = '';

    this.api.getCycleParticipantsWithNotes(this.selectedCycle.id).subscribe({
      next: (payload) => {
        this.cycleParticipants = payload.participants || [];

        if (!this.selectedParticipantId && this.cycleParticipants.length > 0) {
          this.selectedParticipantId = this.cycleParticipants[0].id;
        } else if (this.selectedParticipantId && !this.cycleParticipants.some((p) => p.id === this.selectedParticipantId)) {
          this.selectedParticipantId = this.cycleParticipants.length ? this.cycleParticipants[0].id : null;
        }

        const noteMap: Record<string, number> = {};
        const draftMap: Record<string, number | ''> = { ...this.participantNoteDraftByKey };
        (payload.notes || []).forEach((item: ParticipantModuleNote) => {
          const key = this.getNoteKey(item.user_id, item.module_id);
          noteMap[key] = Number(item.note);
          draftMap[key] = Number(item.note);
        });
        this.participantNotesByKey = noteMap;
        this.participantNoteDraftByKey = draftMap;
        this.participantsLoading = false;
      },
      error: (err) => {
        this.participantsLoading = false;
        this.participantsErrorMessage = err?.error?.message || 'Impossible de charger les participants et leurs notes.';
      },
    });
  }

  selectParticipant(participantId: number): void {
    this.selectedParticipantId = participantId;
    this.participantsSuccessMessage = '';
    this.participantsErrorMessage = '';
  }

  get selectedParticipant(): CycleParticipant | null {
    if (!this.selectedParticipantId) return null;
    return this.cycleParticipants.find((p) => p.id === this.selectedParticipantId) || null;
  }

  getNoteKey(userId: number, moduleId: number): string {
    return `${userId}-${moduleId}`;
  }

  getParticipantNoteValue(userId: number, moduleId: number): number | '' {
    const key = this.getNoteKey(userId, moduleId);
    if (this.participantNoteDraftByKey[key] !== undefined) {
      return this.participantNoteDraftByKey[key];
    }
    if (this.participantNotesByKey[key] !== undefined) {
      return this.participantNotesByKey[key];
    }
    return '';
  }

  updateParticipantNoteDraft(userId: number, moduleId: number, rawValue: string): void {
    const key = this.getNoteKey(userId, moduleId);
    if (rawValue === '') {
      this.participantNoteDraftByKey[key] = '';
      return;
    }
    const value = Number(rawValue);
    if (Number.isNaN(value)) return;
    this.participantNoteDraftByKey[key] = value;
  }

  saveParticipantModuleNote(userId: number, moduleId: number): void {
    if (!this.selectedCycle?.id) return;
    const key = this.getNoteKey(userId, moduleId);
    const draftValue = this.participantNoteDraftByKey[key];

    if (draftValue === '' || draftValue === undefined || draftValue === null) {
      this.participantsErrorMessage = 'Veuillez saisir une note.';
      return;
    }

    const note = Number(draftValue);
    if (Number.isNaN(note) || note < 0 || note > 100) {
      this.participantsErrorMessage = 'La note doit être entre 0 et 100.';
      return;
    }

    this.savingNoteKey = key;
    this.participantsErrorMessage = '';
    this.participantsSuccessMessage = '';

    this.api.upsertParticipantModuleNote({
      cycle_id: this.selectedCycle.id,
      module_id: moduleId,
      user_id: userId,
      note,
    }).subscribe({
      next: () => {
        this.participantNotesByKey[key] = note;
        this.participantNoteDraftByKey[key] = note;
        this.participantsSuccessMessage = 'Note enregistrée avec succès.';
        this.savingNoteKey = null;
      },
      error: (err) => {
        this.participantsErrorMessage = err?.error?.message || 'Impossible d’enregistrer la note.';
        this.savingNoteKey = null;
      },
    });
  }

  getParticipantAverageNote(userId: number): string {
    const values: number[] = [];
    this.modules.forEach((module) => {
      const key = this.getNoteKey(userId, module.id);
      const saved = this.participantNotesByKey[key];
      if (saved !== undefined && saved !== null && !Number.isNaN(Number(saved))) {
        values.push(Number(saved));
      }
    });
    if (values.length === 0) return '—';
    const avg = values.reduce((acc, val) => acc + val, 0) / values.length;
    return `${Math.round(avg * 100) / 100}%`;
  }

  getParticipantGradedModulesCount(userId: number): number {
    let count = 0;
    this.modules.forEach((module) => {
      const key = this.getNoteKey(userId, module.id);
      if (this.participantNotesByKey[key] !== undefined && this.participantNotesByKey[key] !== null) {
        count += 1;
      }
    });
    return count;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
