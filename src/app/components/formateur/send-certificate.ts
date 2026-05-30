import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

export interface CertificateDialogData {
  studentId: number;
  studentName: string;
  courseTitle: string;
  cycleId: number;
}

@Component({
  selector: 'app-send-certificate',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './send-certificate.html',
  styleUrls: ['./send-certificate.css']
})
export class SendCertificateComponent implements OnInit {
  certificateForm!: FormGroup;
  isLoading = false;
  submitted = false;

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<SendCertificateComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CertificateDialogData
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.certificateForm = this.fb.group({
      titre: [
        `Certificat de Participation - ${this.data.courseTitle}`,
        [Validators.required, Validators.minLength(5)]
      ],
      description: [
        `${this.data.studentName} a complété avec succès la formation "${this.data.courseTitle}".`,
        [Validators.required, Validators.minLength(10)]
      ]
    });
  }

  get titre() {
    return this.certificateForm.get('titre');
  }

  get description() {
    return this.certificateForm.get('description');
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.certificateForm.invalid) {
      this.snackBar.open('Veuillez remplir tous les champs obligatoires', 'Fermer', {
        duration: 3000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.isLoading = true;

    const certificateData = {
      user_id: this.data.studentId,
      cycle_id: this.data.cycleId,
      titre: this.certificateForm.value.titre,
      description: this.certificateForm.value.description
    };

    // Close dialog with data to be handled by parent component
    this.dialogRef.close({ success: true, data: certificateData });
  }

  resetForm(): void {
    this.submitted = false;
    this.initializeForm();
  }
}
