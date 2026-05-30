import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { TranslatePipe } from '../../../pipes/translate.pipe';
import { Participant } from '../../../models/index';
import { AuthService } from '../../../services/auth';
import { ParticipantService } from '../../../services/participant.service';

@Component({
  selector: 'app-admin-participants',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './participants.html',
  styleUrls: ['./participants.css'],
})
export class AdminParticipantsComponent implements OnInit {
  participants: Participant[] = [];
  showForm: boolean = true;
  newParticipant: Participant = {
    id: 0,
    nom_prenom: '',
    cin: 0,
    entreprise: '',
    tel_fix: '',
    email: '',
  };
  loading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  selectedParticipant: Participant | null = null;

  // Edit state
  editingParticipant: Participant | null = null;
  editForm = { nom_prenom: '', cin: 0, entreprise: '', tel_fix: '', email: '' };
  editing = false;

  constructor(
    private authService: AuthService,
    private participantService: ParticipantService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.loadParticipants();
  }

  loadParticipants() {
    this.loading = true;
    this.errorMessage = '';
    this.participantService.getAll().subscribe({
      next: (data) => {
        this.participants = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading participants:', error);
        this.errorMessage = 'Erreur lors du chargement des participants';
        this.loading = false;
      },
    });
  }

  addParticipant() {
    if (!this.newParticipant.nom_prenom || !this.newParticipant.cin || !this.newParticipant.entreprise || !this.newParticipant.tel_fix) {
      this.errorMessage = 'Veuillez remplir tous les champs obligatoires';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.participantService.create(this.newParticipant).subscribe({
      next: (response) => {
        console.log('Participant created:', response);
        this.loadParticipants();
        this.resetForm();
      },
      error: (error) => {
        console.error('Error creating participant:', error);
        this.errorMessage = 'Erreur lors de l\'ajout du participant';
        this.loading = false;
      },
    });
  }

  deleteParticipant(id: number) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce participant ?')) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.participantService.delete(id).subscribe({
      next: (response) => {
        console.log('Participant deleted:', response);
        this.loadParticipants();
      },
      error: (error) => {
        console.error('Error deleting participant:', error);
        this.errorMessage = 'Erreur lors de la suppression du participant';
        this.loading = false;
      },
    });
  }

  openDetail(participant: Participant) {
    this.selectedParticipant = participant;
  }

  closeDetail() {
    this.selectedParticipant = null;
  }

  openEdit(participant: Participant) {
    this.editingParticipant = participant;
    this.editForm = {
      nom_prenom: participant.nom_prenom,
      cin: participant.cin || 0,
      entreprise: participant.entreprise || '',
      tel_fix: participant.tel_fix || '',
      email: participant.email || '',
    };
  }

  closeEdit() {
    this.editingParticipant = null;
    this.editing = false;
  }

  saveEdit() {
    if (!this.editingParticipant) return;
    if (!this.editForm.nom_prenom || !this.editForm.cin || !this.editForm.tel_fix) {
      this.errorMessage = 'Veuillez remplir tous les champs obligatoires';
      return;
    }

    this.editing = true;
    this.errorMessage = '';
    const updatedParticipant: Participant = {
      ...this.editingParticipant,
      ...this.editForm,
    };

    this.participantService.update(this.editingParticipant.id!, updatedParticipant).subscribe({
      next: () => {
        const idx = this.participants.findIndex(p => p.id === this.editingParticipant!.id);
        if (idx !== -1) {
          this.participants[idx] = updatedParticipant;
        }
        this.editing = false;
        this.editingParticipant = null;
        this.successMessage = 'Participant modifié avec succès';
        setTimeout(() => { this.successMessage = ''; }, 3000);
      },
      error: (error) => {
        console.error('Error updating participant:', error);
        this.errorMessage = 'Erreur lors de la modification du participant';
        this.editing = false;
      },
    });
  }

  toggleForm() {
    this.showForm = !this.showForm;
  }

  resetForm() {
    this.newParticipant = {
      id: 0,
      nom_prenom: '',
      cin: 0,
      entreprise: '',
      tel_fix: '',
      email: '',
    };
    this.showForm = false;
    this.errorMessage = '';
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
