import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { UserSidebarComponent } from '../shared/sidebar/sidebar';

@Component({
  selector: 'app-test',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, UserSidebarComponent],
  templateUrl: './test.html',
  styleUrls: ['./test.css'],
})
export class TestComponent {
  constructor(
    public authService: AuthService,
    private router: Router
  ) {
    console.log('TestComponent initialized');
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
