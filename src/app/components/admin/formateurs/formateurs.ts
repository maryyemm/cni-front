import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { TranslatePipe } from '../../../pipes/translate.pipe';
import { Formateur, Message, RegisteredFormateur } from '../../../models/index';
import { AuthService } from '../../../services/auth';
import { ApiService } from '../../../services/api';
import { FormateurService } from '../../../services/formateur.service';
import { NotificationBellComponent } from '../../shared/notification-bell/notification-bell';

@Component({
  selector: 'app-admin-formateurs',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, NotificationBellComponent, TranslatePipe],
  templateUrl: './formateurs.html',
  styleUrls: ['./formateurs.css'],
})
export class AdminFormateursComponent implements OnInit {
  formateurs: Formateur[] = [];
  loading = false;
  errorMessage = '';
  successMessage = '';

  // Registered formateurs (users table, role=formateur)
  registeredFormateurs: RegisteredFormateur[] = [];
  registeredLoading = false;

  // Active tab
  activeTab: 'list' | 'registered' = 'list';

  // Messaging
  selectedFormateur: RegisteredFormateur | null = null;
  messages: Message[] = [];
  newMessage = '';
  isSending = false;
  messagesLoading = false;
  unreadCounts: Record<number, number> = {};

  // Registered formateur editing
  editingRegisteredFormateur: RegisteredFormateur | null = null;
  registeredEditForm = { nom_complet: '', email: '', telephone: '' };
  registeredEditImageFile: File | null = null;
  registeredEditImagePreview: string | null = null;
  registeredSaving = false;

  constructor(
    private authService: AuthService,
    private api: ApiService,
    private formateurService: FormateurService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.loadFormateurs();
    this.loadRegisteredFormateurs();
    this.loadUnreadCounts();
  }

  loadFormateurs() {
    this.loading = true;
    this.formateurService.getAll().subscribe({
      next: (data) => { this.formateurs = data; this.loading = false; },
      error: () => { this.errorMessage = 'Erreur lors du chargement des formateurs'; this.loading = false; },
    });
  }

  loadRegisteredFormateurs() {
    this.registeredLoading = true;
    this.api.getFormateursInscrits().subscribe({
      next: (data) => { this.registeredFormateurs = data; this.registeredLoading = false; },
      error: () => { this.registeredLoading = false; },
    });
  }

  loadUnreadCounts() {
    this.api.getUnreadCounts().subscribe({
      next: (counts) => {
        this.unreadCounts = {};
        counts.forEach(c => { this.unreadCounts[c.user_id] = c.count; });
      },
    });
  }

  validate(f: RegisteredFormateur, statut: 'validated' | 'rejected') {
    this.api.validateFormateur(f.id, statut).subscribe({
      next: () => { f.statut = statut; },
    });
  }

  // ── Messaging ──

  openChat(f: RegisteredFormateur) {
    this.selectedFormateur = f;
    this.messagesLoading = true;
    this.api.getMessagesForUser(f.id).subscribe({
      next: (msgs) => {
        this.messages = msgs;
        this.messagesLoading = false;
        // Clear unread count for this formateur
        delete this.unreadCounts[f.id];
      },
      error: () => { this.messagesLoading = false; },
    });
  }

  closeChat() {
    this.selectedFormateur = null;
    this.messages = [];
    this.newMessage = '';
  }

  openEditRegisteredFormateur(f: RegisteredFormateur) {
    this.editingRegisteredFormateur = f;
    this.registeredEditForm = {
      nom_complet: f.nom_complet,
      email: f.email,
      telephone: f.telephone || '',
    };
    this.registeredEditImagePreview = f.image || null;
    this.registeredEditImageFile = null;
  }

  closeEditRegisteredFormateur() {
    this.editingRegisteredFormateur = null;
    this.registeredSaving = false;
  }

  onRegisteredEditImageChange(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.registeredEditImageFile = file;
    const reader = new FileReader();
    reader.onload = () => { this.registeredEditImagePreview = reader.result as string; };
    reader.readAsDataURL(file);
  }

  saveRegisteredFormateurEdit() {
    if (!this.editingRegisteredFormateur) return;
    this.registeredSaving = true;
    const fd = new FormData();
    fd.append('nom_complet', this.registeredEditForm.nom_complet);
    fd.append('email', this.registeredEditForm.email);
    fd.append('telephone', this.registeredEditForm.telephone);
    if (this.registeredEditImageFile) {
      fd.append('image', this.registeredEditImageFile);
    }

    this.api.updateRegisteredFormateur(this.editingRegisteredFormateur.id, fd).subscribe({
      next: ({ user }) => {
        const idx = this.registeredFormateurs.findIndex((item) => item.id === user.id);
        if (idx !== -1) {
          this.registeredFormateurs[idx] = { ...this.registeredFormateurs[idx], ...user };
        }
        this.registeredSaving = false;
        this.editingRegisteredFormateur = null;
        this.successMessage = 'Profil formateur mis à jour avec succès.';
        setTimeout(() => { this.successMessage = ''; }, 3000);
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Erreur lors de la mise à jour';
        this.registeredSaving = false;
      },
    });
  }

  sendMessage() {
    if (!this.newMessage.trim() || !this.selectedFormateur || this.isSending) return;
    this.isSending = true;
    this.api.sendMessage(this.newMessage.trim(), this.selectedFormateur.id).subscribe({
      next: (msg) => {
        this.messages.push(msg);
        this.newMessage = '';
        this.isSending = false;
      },
      error: () => { this.isSending = false; },
    });
  }

  getStatutLabel(s: string): string {
    if (s === 'validated') return 'Validé';
    if (s === 'rejected')  return 'Rejeté';
    return 'En attente';
  }

  getStatutClass(s: string): string {
    if (s === 'validated') return 'badge-validated';
    if (s === 'rejected')  return 'badge-rejected';
    return 'badge-pending';
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
