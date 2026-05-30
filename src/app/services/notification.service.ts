import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { Notification } from '../models/index';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class NotificationService implements OnDestroy {
  private apiUrl = 'http://localhost:5000/api';
  private socket: Socket | null = null;

  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();

  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private http: HttpClient, private authService: AuthService) {
    this.authService.currentUser$.subscribe(user => {
      const token = this.authService.getToken();
      if (user && token) {
        this.connect();
        this.loadNotifications();
      } else {
        this.disconnect();
        this.notificationsSubject.next([]);
        this.unreadCountSubject.next(0);
      }
    });
  }

  private connect(): void {
    const token = this.authService.getToken();
    if (!token || this.socket?.connected) return;

    this.socket = io('http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    this.socket.on('new_notification', (notif: Notification) => {
      const current = this.notificationsSubject.value;
      this.notificationsSubject.next([notif, ...current]);
      this.unreadCountSubject.next(this.unreadCountSubject.value + 1);
    });

    this.socket.on('connect_error', (err: Error) => {
      console.warn('Socket connection error:', err.message);
    });
  }

  private disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  loadNotifications(): void {
    const token = this.authService.getToken();
    if (!token) {
      this.notificationsSubject.next([]);
      this.unreadCountSubject.next(0);
      return;
    }

    this.http.get<{ success: boolean; notifications: Notification[] }>(
      `${this.apiUrl}/notifications`
    ).subscribe({
      next: (res) => {
        if (res.success) {
          this.notificationsSubject.next(res.notifications);
          this.unreadCountSubject.next(res.notifications.filter(n => !n.is_read).length);
        }
      },
      error: (err) => {
        if (err?.status === 401 || err?.status === 403) {
          this.disconnect();
          this.notificationsSubject.next([]);
          this.unreadCountSubject.next(0);
          return;
        }
        console.warn('Failed to load notifications:', err.message);
      },
    });
  }

  markAsRead(id: number): void {
    this.http.put(`${this.apiUrl}/notifications/${id}/read`, {}).subscribe({
      next: () => {
        const updated = this.notificationsSubject.value.map(n =>
          n.id === id ? { ...n, is_read: 1 } : n
        );
        this.notificationsSubject.next(updated);
        this.unreadCountSubject.next(updated.filter(n => !n.is_read).length);
      },
    });
  }

  markAllAsRead(): void {
    this.http.put(`${this.apiUrl}/notifications/read-all`, {}).subscribe({
      next: () => {
        const updated = this.notificationsSubject.value.map(n => ({ ...n, is_read: 1 }));
        this.notificationsSubject.next(updated);
        this.unreadCountSubject.next(0);
      },
    });
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
