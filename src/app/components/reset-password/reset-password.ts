import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ForgotPasswordService } from '../../services/forgot-password.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './reset-password.html',
  styleUrls: ['./reset-password.css'],
})
export class ResetPasswordComponent implements OnInit {
  token: string = '';
  new_password: string = '';
  confirm_password: string = '';
  loading: boolean = false;
  error: string = '';
  success: string = '';
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;

  constructor(
    private forgotPasswordService: ForgotPasswordService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    if (!this.token) {
      this.error = 'Token invalide ou manquant';
    }
  }

  togglePasswordVisibility(field: string) {
    if (field === 'new') {
      this.showPassword = !this.showPassword;
    } else if (field === 'confirm') {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  resetPassword() {
    this.error = '';
    this.success = '';

    // Validation
    if (!this.token) {
      this.error = 'Token invalide';
      return;
    }

    if (!this.new_password) {
      this.error = 'Veuillez entrer un nouveau mot de passe';
      return;
    }

    if (this.new_password.length < 6) {
      this.error = 'Le mot de passe doit contenir au moins 6 caractères';
      return;
    }

    if (this.new_password !== this.confirm_password) {
      this.error = 'Les mots de passe ne correspondent pas';
      return;
    }

    this.loading = true;
    this.forgotPasswordService.resetPassword(this.token, this.new_password).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.success = 'Mot de passe réinitialisé avec succès!';
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        } else {
          this.error = response.message || 'Erreur lors de la réinitialisation';
        }
      },
      error: (error) => {
        this.loading = false;
        const message = error.error?.message || 'Erreur lors de la réinitialisation du mot de passe';
        this.error = message;
      },
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
