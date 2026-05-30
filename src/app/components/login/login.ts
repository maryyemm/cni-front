import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { ForgotPasswordService } from '../../services/forgot-password.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class LoginComponent {
  username: string = '';
  password: string = '';
  loading: boolean = false;
  error: string = '';

  // Forgot password
  showForgotPasswordModal: boolean = false;
  forgotPasswordEmail: string = '';
  forgotPasswordLoading: boolean = false;
  forgotPasswordError: string = '';
  forgotPasswordSuccess: string = '';
  whatsappLink: string = '';
  resetLink: string = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private forgotPasswordService: ForgotPasswordService,
  ) {}

  login() {
    this.loading = true;
    this.error = '';

    if (!this.username || !this.password) {
      this.error = 'Veuillez remplir tous les champs';
      this.loading = false;
      return;
    }

    this.authService.login(this.username, this.password).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          // Route based on role
          if (response.user?.role === 'admin') {
            this.router.navigate(['/admin/dashboard']);
          } else if (response.user?.role === 'user' || (response.user?.role as string) === 'etudiant') {
            this.router.navigate(['/user/formations']);
          } else if (response.user?.role === 'formateur') {
            this.router.navigate(['/formateur/dashboard']);
          } else {
            this.error = 'Rôle utilisateur non reconnu';
          }
        } else {
          this.error = response.message || 'Erreur de connexion';
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Erreur de connexion. Veuillez vérifier vos identifiants.';
        console.error('Login error:', err);
      },
    });
  }

  openForgotPasswordModal() {
    this.showForgotPasswordModal = true;
    this.forgotPasswordEmail = '';
    this.forgotPasswordError = '';
    this.forgotPasswordSuccess = '';
    this.whatsappLink = '';
    this.resetLink = '';
  }

  closeForgotPasswordModal() {
    this.showForgotPasswordModal = false;
  }

  submitForgotPassword() {
    if (!this.forgotPasswordEmail) {
      this.forgotPasswordError = 'Veuillez entrer un email ou un numéro de téléphone';
      return;
    }

    this.forgotPasswordLoading = true;
    this.forgotPasswordError = '';
    this.forgotPasswordSuccess = '';
    this.whatsappLink = '';
    this.resetLink = '';

    this.forgotPasswordService.forgotPassword(this.forgotPasswordEmail).subscribe({
      next: (response) => {
        this.forgotPasswordLoading = false;
        if (response.success) {
          this.resetLink = response.resetLink || '';
          if (response.whatsappNumber && response.whatsappMessage) {
            const phoneNumber = response.whatsappNumber;
            const message = encodeURIComponent(response.whatsappMessage);
            this.whatsappLink = `https://wa.me/${phoneNumber}?text=${message}`;
            this.forgotPasswordSuccess = `Lien WhatsApp généré.`;
            // Automatically open WhatsApp in a new tab/window
            try {
              window.open(this.whatsappLink, '_blank');
            } catch (e) {
              console.warn('Could not open WhatsApp link automatically', e);
            }
          } else if (this.resetLink) {
            this.forgotPasswordSuccess = `Lien de réinitialisation généré. Copiez ou ouvrez le lien ci-dessous.`;
          } else {
            this.forgotPasswordSuccess = `Lien de réinitialisation généré.`;
          }
        } else {
          this.forgotPasswordError = response.message || 'Erreur lors de la génération du lien';
        }
      },
      error: (error) => {
        this.forgotPasswordLoading = false;
        const message = error.error?.message || 'Erreur lors de la demande de réinitialisation';
        this.forgotPasswordError = message;
      },
    });
  }
}