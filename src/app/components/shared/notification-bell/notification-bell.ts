import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../services/notification.service';
import { Notification } from '../../../models/index';

@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification-bell.html',
  styleUrls: ['./notification-bell.css'],
})
export class NotificationBellComponent implements OnInit {
  notifications: Notification[] = [];
  unreadCount = 0;
  isOpen = false;

  constructor(public notificationService: NotificationService) {}

  ngOnInit(): void {
    this.notificationService.notifications$.subscribe(n => {
      this.notifications = n;
    });
    this.notificationService.unreadCount$.subscribe(c => {
      this.unreadCount = c;
    });
  }

  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
  }

  markAsRead(notif: Notification, event: Event): void {
    event.stopPropagation();
    if (!notif.is_read) {
      this.notificationService.markAsRead(notif.id);
    }
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead();
  }

  getIcon(type: string): string {
    switch (type) {
      case 'inscription':   return 'fas fa-user-plus';
      case 'cv_uploaded':   return 'fas fa-file-upload';
      case 'validated':     return 'fas fa-check-circle';
      case 'rejected':      return 'fas fa-times-circle';
      default:              return 'fas fa-bell';
    }
  }

  getIconColor(type: string): string {
    switch (type) {
      case 'inscription':   return '#1e8e87';
      case 'cv_uploaded':   return '#f59e0b';
      case 'validated':     return '#22c55e';
      case 'rejected':      return '#e11d48';
      default:              return '#64748b';
    }
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diff < 60) return 'À l\'instant';
    if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
    return date.toLocaleDateString('fr-FR');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.notif-bell-wrapper')) {
      this.isOpen = false;
    }
  }
}
