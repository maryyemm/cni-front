import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ForgotPasswordService {
private apiUrl = 'http://localhost:5000/api/auth';

  constructor(private http: HttpClient) {}

  // Request password reset link
  forgotPassword(email_or_phone: string): Observable<{
    success: boolean;
    message: string;
    whatsappNumber?: string;
    whatsappMessage?: string;
    resetLink?: string;
  }> {
    return this.http.post<any>(`${this.apiUrl}/forgot-password`, {
      email_or_phone,
    });
  }

  // Reset password with token
  resetPassword(token: string, new_password: string): Observable<{
    success: boolean;
    message: string;
  }> {
    return this.http.post<any>(`${this.apiUrl}/reset-password`, {
      token,
      new_password,
    });
  }
}
