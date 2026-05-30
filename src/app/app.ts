import { Component } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NotificationService } from './services/notification.service';
import { TranslationService } from './services/translation.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  protected title = 'my-platforme';
  private currentUrl = '/';
  private currentLang: string;

  constructor(
    private router: Router,
    private notificationService: NotificationService,
    private translationService: TranslationService,
  ) {
    this.currentUrl = this.router.url;
    this.currentLang = this.translationService.getCurrentLanguage();
    // Eager init keeps socket/API notifications active on all protected pages.
    void this.notificationService;

    this.translationService.currentLanguage$.subscribe((lang) => {
      this.currentLang = lang;
      this.applyRouteLanguageDirection();
    });

    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    ).subscribe(({ urlAfterRedirects }) => {
      this.currentUrl = urlAfterRedirects;
      this.applyRouteLanguageDirection();
    });

    this.applyRouteLanguageDirection();
  }

  private applyRouteLanguageDirection(): void {
    const isAdminRoute = this.currentUrl.startsWith('/admin');
    if (isAdminRoute) {
      document.documentElement.dir = this.currentLang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = this.currentLang;
    } else {
      document.documentElement.dir = 'ltr';
      document.documentElement.lang = 'fr';
    }
  }
}
