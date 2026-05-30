import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../../services/auth';
import { StudentAiAssistantComponent } from '../ai-assistant/ai-assistant';

@Component({
  selector: 'app-user-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, StudentAiAssistantComponent],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'],
})
export class UserSidebarComponent {
  constructor(
    public authService: AuthService,
    private router: Router,
  ) {}

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
