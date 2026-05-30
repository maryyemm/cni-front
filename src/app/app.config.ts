import { ApplicationConfig, APP_INITIALIZER } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http';
import { routes } from './app.routes';
import { authInterceptor } from './interceptors/auth.interceptor';
import { TranslationService } from './services/translation.service';
import { provideAnimations } from '@angular/platform-browser/animations';

export function initializeApp(translationService: TranslationService) {
  return () => {
    console.log('🔧 APP_INITIALIZER: Starting translation loading...');
    return translationService.loadTranslations().then(() => {
      console.log('🔧 APP_INITIALIZER: Translation loading completed');
    });
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideAnimations(),
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor])
    ),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeApp,
      deps: [TranslationService],
      multi: true,
    },
  ]
};