import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from 'app/services/api';
import { AuthService } from '../../services/auth';
import { Cycle, User } from 'app/models/index';

function passwordMatchValidator(control: AbstractControl) {
  const password = control.get('password');
  const confirm = control.get('confirm_password');
  if (password && confirm && password.value !== confirm.value) {
    confirm.setErrors({ passwordMismatch: true });
  } else {
    confirm?.setErrors(null);
  }
  return null;
}

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  providers: [ApiService],
  templateUrl: './signup.html',
  styleUrls: ['./signup.css'],
})
export class SignupComponent implements OnInit {
  signupForm: FormGroup;
  errorMessages: string[] = [];
  successMessage: string = '';
  isLoading: boolean = false;
  formationsLoading: boolean = false;
  selectedRole: 'etudiant' | 'formateur' = 'etudiant';
  photoPreview: string | null = null;
  photoFile: File | null = null;

  availableFormations: Cycle[] = [];
  selectedFormationIds = new Set<number>();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private api: ApiService,
    private authService: AuthService,
  ) {
    this.signupForm = this.fb.group(
      {
        nom_complet: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        telephone: [''],
        date_naissance: ['', Validators.required],
        scolarite: ['', Validators.required],
        specialite: ['', [Validators.required, Validators.minLength(2)]],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirm_password: ['', Validators.required],
      },
      { validators: passwordMatchValidator },
    );
  }

  ngOnInit(): void {
    this.loadPublicFormations();
  }

  get f() {
    return this.signupForm.controls;
  }

  private loadPublicFormations(): void {
    this.formationsLoading = true;
    this.api.getPublicFormations().subscribe({
      next: (formations) => {
        this.availableFormations = formations;
        this.formationsLoading = false;
      },
      error: () => {
        this.availableFormations = [];
        this.formationsLoading = false;
      },
    });
  }

  setRole(role: 'etudiant' | 'formateur'): void {
    this.selectedRole = role;
    const dateControl = this.signupForm.get('date_naissance');
    const scolariteControl = this.signupForm.get('scolarite');
    const specialiteControl = this.signupForm.get('specialite');
    const telControl = this.signupForm.get('telephone');

    if (role === 'formateur') {
      dateControl?.clearValidators();
      dateControl?.setValue('');
      scolariteControl?.clearValidators();
      scolariteControl?.setValue('');
      specialiteControl?.clearValidators();
      specialiteControl?.setValue('');
      this.selectedFormationIds.clear();
      telControl?.setValidators([Validators.required]);
    } else {
      dateControl?.setValidators([Validators.required]);
      scolariteControl?.setValidators([Validators.required]);
      specialiteControl?.setValidators([Validators.required, Validators.minLength(2)]);
      telControl?.clearValidators();
      telControl?.setValue('');
    }

    dateControl?.updateValueAndValidity();
    scolariteControl?.updateValueAndValidity();
    specialiteControl?.updateValueAndValidity();
    telControl?.updateValueAndValidity();
  }

  isFormationSelected(formationId: number): boolean {
    return this.selectedFormationIds.has(formationId);
  }

  toggleFormationInterest(formationId: number): void {
    if (this.selectedFormationIds.has(formationId)) {
      this.selectedFormationIds.delete(formationId);
    } else {
      this.selectedFormationIds.add(formationId);
    }
  }

  onPhotoChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.photoFile = file;
      const reader = new FileReader();
      reader.onload = () => (this.photoPreview = reader.result as string);
      reader.readAsDataURL(file);
    } else {
      this.photoFile = null;
      this.photoPreview = null;
    }
  }

  onSubmit(): void {
    this.errorMessages = [];
    this.successMessage = '';

    if (this.signupForm.invalid) {
      this.buildErrors();
      return;
    }

    if (this.selectedRole === 'etudiant' && this.selectedFormationIds.size === 0) {
      this.errorMessages = ['Veuillez sélectionner au moins une formation qui vous intéresse'];
      return;
    }

    this.isLoading = true;

    const formData = new FormData();
    formData.append('nom_complet', this.f['nom_complet'].value);
    formData.append('email', this.f['email'].value);
    formData.append('telephone', this.f['telephone'].value ?? '');
    formData.append('password', this.f['password'].value);
    formData.append('role', this.selectedRole === 'formateur' ? 'formateur' : 'user');

    if (this.selectedRole === 'etudiant') {
      formData.append('date_naissance', this.f['date_naissance'].value);
      formData.append('scolarite', this.f['scolarite'].value);
      formData.append('specialite', this.f['specialite'].value);
      formData.append('formation_interests', JSON.stringify([...this.selectedFormationIds]));
    }

    if (this.photoFile) {
      formData.append('image', this.photoFile);
    }

    interface SignupResponse {
      success: boolean;
      message: string;
      token?: string;
      user?: User;
    }

    interface ApiError {
      error?: {
        message?: string;
      };
    }

    this.api.signup(formData).subscribe({
      next: (response: SignupResponse) => {
        this.isLoading = false;
        if (response.success && response.token && response.user) {
          this.authService.setAuthState(response.user, response.token);

          if (response.user.role === 'formateur') {
            this.router.navigate(['/formateur/dashboard']);
          } else {
            this.router.navigate(['/user/formations']);
          }
          return;
        }

        this.successMessage =
          'Inscription réussie ! Vous pouvez maintenant vous connecter.';
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err: ApiError) => {
        this.isLoading = false;
        this.errorMessages = [
          err?.error?.message ?? 'Une erreur est survenue.',
        ];
      },
    });
  }

  private buildErrors(): void {
    const c = this.f;
    if (c['nom_complet'].errors?.['required'])
      this.errorMessages.push('Le nom complet est requis');
    if (c['nom_complet'].errors?.['minlength'])
      this.errorMessages.push('Le nom doit contenir au moins 3 caractères');
    if (c['email'].errors?.['required'])
      this.errorMessages.push("L'email est requis");
    if (c['email'].errors?.['email'])
      this.errorMessages.push("L'email n'est pas valide");
    if (c['telephone'].errors?.['required'])
      this.errorMessages.push('Le numéro de téléphone est requis');

    if (this.selectedRole === 'etudiant') {
      if (c['date_naissance'].errors?.['required'])
        this.errorMessages.push('La date de naissance est requise');
      if (c['scolarite'].errors?.['required'])
        this.errorMessages.push('Le niveau de scolarité est requis');
      if (c['specialite'].errors?.['required'])
        this.errorMessages.push('La spécialité est requise');
      if (c['specialite'].errors?.['minlength'])
        this.errorMessages.push('La spécialité doit contenir au moins 2 caractères');
      if (this.selectedFormationIds.size === 0)
        this.errorMessages.push('Veuillez sélectionner au moins une formation qui vous intéresse');
    }

    if (c['password'].errors?.['required'])
      this.errorMessages.push('Le mot de passe est requis');
    if (c['password'].errors?.['minlength'])
      this.errorMessages.push(
        'Le mot de passe doit contenir au moins 8 caractères',
      );
    if (c['confirm_password'].errors?.['passwordMismatch'])
      this.errorMessages.push('Les mots de passe ne correspondent pas');
  }
}
