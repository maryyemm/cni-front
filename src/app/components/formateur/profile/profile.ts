import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { ApiService } from '../../../services/api';
import { Message } from '../../../models/index';
import { NotificationBellComponent } from '../../shared/notification-bell/notification-bell';

@Component({
  selector: 'app-formateur-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink, RouterLinkActive, NotificationBellComponent],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css'],
})
export class FormateurProfileComponent implements OnInit {
  private readonly assetsBaseUrl = 'http://localhost:5000';
  profileForm: FormGroup;
  isLoading = false;
  successMessage = '';
  errorMessage = '';
  photoPreview: string | null = null;
  photoFile: File | null = null;

  // CV
  cvFile: File | null = null;
  cvName: string | null = null;
  currentCvUrl: string | null = null;

  // Validation status
  currentStatut: 'pending' | 'validated' | 'rejected' | null = null;

  // Inbox
  messages: Message[] = [];
  newMessage = '';
  isSending = false;
  messagesLoading = false;

  @ViewChild('messagesEnd') messagesEnd?: ElementRef;

  constructor(
    private fb: FormBuilder,
    public authService: AuthService,
    private api: ApiService,
    private router: Router,
  ) {
    this.profileForm = this.fb.group({
      nom_complet: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: [''],
      specialite: [''],
      direction:  [''],
      entreprise: [''],
      password: ['', [Validators.minLength(8)]],
    });
  }

  ngOnInit() {
    this.loadProfile();
    this.loadMessages();
  }

  private loadProfile(): void {
    this.api.getProfile().subscribe({
      next: (response) => {
        this.profileForm.patchValue({
          nom_complet: response.nom_complet,
          email:       response.email,
          telephone:   response.telephone  || '',
          specialite:  (response as any).specialite  || '',
          direction:   (response as any).direction   || '',
          entreprise:  (response as any).entreprise  || '',
        });
        this.photoPreview = this.toAbsoluteAssetUrl(response.image) || null;
        this.currentCvUrl = this.toAbsoluteAssetUrl((response as any).cv) || null;
        this.cvName = this.currentCvUrl ? this.extractFilename(this.currentCvUrl) : null;
        this.currentStatut = (response as any).statut || 'pending';
      },
      error: () => {
        this.errorMessage = 'Impossible de charger votre profil.';
      },
    });
  }

  loadMessages(): void {
    this.messagesLoading = true;
    this.api.getMyMessages().subscribe({
      next: (msgs) => {
        this.messages = msgs;
        this.messagesLoading = false;
        setTimeout(() => this.scrollToBottom(), 50);
      },
      error: () => { this.messagesLoading = false; },
    });
  }

  sendMessage(): void {
    if (!this.newMessage.trim() || this.isSending) return;
    this.isSending = true;
    this.api.sendMessage(this.newMessage.trim()).subscribe({
      next: (msg) => {
        this.messages.push(msg);
        this.newMessage = '';
        this.isSending = false;
        setTimeout(() => this.scrollToBottom(), 50);
      },
      error: () => { this.isSending = false; },
    });
  }

  private scrollToBottom(): void {
    this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
  }

  private extractFilename(url: string): string {
    const parts = url.split('/');
    return parts[parts.length - 1];
  }

  private toAbsoluteAssetUrl(url?: string | null): string | null {
    if (!url) return null;
    if (/^https?:\/\//i.test(url)) return url;
    if (url.startsWith('/')) return `${this.assetsBaseUrl}${url}`;
    return `${this.assetsBaseUrl}/${url}`;
  }

  onPhotoChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.photoFile = file;
      const reader = new FileReader();
      reader.onload = () => (this.photoPreview = reader.result as string);
      reader.readAsDataURL(file);
    }
  }

  onCvChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.cvFile = file;
      this.cvName = file.name;
    }
  }

  submit(): void {
    if (this.profileForm.invalid) {
      this.errorMessage = 'Veuillez corriger les champs requis.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formData = new FormData();
    formData.append('nom_complet', this.profileForm.value.nom_complet);
    formData.append('email',       this.profileForm.value.email);
    formData.append('telephone',   this.profileForm.value.telephone  || '');
    formData.append('specialite',  this.profileForm.value.specialite || '');
    formData.append('direction',   this.profileForm.value.direction  || '');
    formData.append('entreprise',  this.profileForm.value.entreprise || '');
    if (this.profileForm.value.password) {
      formData.append('password', this.profileForm.value.password);
    }
    if (this.photoFile) formData.append('image', this.photoFile);
    if (this.cvFile)    formData.append('cv', this.cvFile);

    this.api.updateProfile(formData).subscribe({
      next: (user) => {
        this.isLoading = false;
        this.successMessage = 'Profil mis à jour avec succès.';
        this.authService.setAuthState(user, localStorage.getItem('token') || '');
        this.photoPreview = this.toAbsoluteAssetUrl(user.image) || this.photoPreview;
        this.currentCvUrl = this.toAbsoluteAssetUrl((user as any).cv) || this.currentCvUrl;
        this.cvName = this.currentCvUrl ? this.extractFilename(this.currentCvUrl) : this.cvName;
        this.currentStatut = (user as any).statut || this.currentStatut;
        this.cvFile = null;
        this.photoFile = null;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error?.error?.message || 'Impossible de mettre à jour le profil.';
      },
    });
  }

  get statutLabel(): string {
    switch (this.currentStatut) {
      case 'validated': return 'Validé';
      case 'rejected':  return 'Rejeté';
      default:          return 'En attente de validation';
    }
  }

  get statutClass(): string {
    switch (this.currentStatut) {
      case 'validated': return 'statut-validated';
      case 'rejected':  return 'statut-rejected';
      default:          return 'statut-pending';
    }
  }

  goBack(): void {
    this.router.navigate(['/formateur/dashboard']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
