import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { ApiService } from '../../../services/api';
import { UserSidebarComponent } from '../shared/sidebar/sidebar';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, UserSidebarComponent],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css'],
})
export class UserProfileComponent implements OnInit {
  profileForm: FormGroup;
  isLoading = false;
  successMessage = '';
  errorMessage = '';
  photoPreview: string | null = null;
  photoFile: File | null = null;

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
      password: ['', [Validators.minLength(8)]],
    });
  }

  ngOnInit(): void {
    this.loadProfile();
  }

  private loadProfile(): void {
    this.api.getProfile().subscribe({
      next: (user) => {
        this.profileForm.patchValue({
          nom_complet: user.nom_complet,
          email: user.email,
          telephone: user.telephone || '',
        });
        this.photoPreview = user.image || null;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger votre profil.';
      },
    });
  }

  onPhotoChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.photoFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.photoPreview = reader.result as string;
    };
    reader.readAsDataURL(file);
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
    formData.append('email', this.profileForm.value.email);
    formData.append('telephone', this.profileForm.value.telephone || '');
    if (this.profileForm.value.password) {
      formData.append('password', this.profileForm.value.password);
    }
    if (this.photoFile) {
      formData.append('image', this.photoFile);
    }

    this.api.updateProfile(formData).subscribe({
      next: (user) => {
        this.isLoading = false;
        this.successMessage = 'Profil mis à jour avec succès.';
        this.authService.setAuthState(user, localStorage.getItem('token') || '');
        this.photoPreview = user.image || this.photoPreview;
        this.photoFile = null;
        this.profileForm.patchValue({ password: '' });
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error?.error?.message || 'Impossible de mettre à jour le profil.';
      },
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
