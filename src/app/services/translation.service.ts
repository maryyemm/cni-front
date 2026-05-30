import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, firstValueFrom } from 'rxjs';

export type Language = 'fr' | 'ar';

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private currentLanguageSubject = new BehaviorSubject<Language>(
    this.getStoredLanguage(),
  );
  public currentLanguage$ = this.currentLanguageSubject.asObservable();

  private translations: { [lang: string]: any } = {};
  private translationsLoaded = false;

  constructor(private http: HttpClient) {
    // Translations will be loaded by APP_INITIALIZER
  }

  /**
   * Get stored language from localStorage or default to French
   */
  private getStoredLanguage(): Language {
    const stored = localStorage.getItem('language');
    return (stored as Language) || 'fr';
  }

  /**
   * Load translation files from assets
   */
  async loadTranslations(): Promise<void> {
    try {
      const [frTranslations, arTranslations] = await Promise.all([
        firstValueFrom(this.http.get('/assets/i18n/fr.json')),
        firstValueFrom(this.http.get('/assets/i18n/ar.json')),
      ]);

      this.translations['fr'] = frTranslations;
      this.translations['ar'] = arTranslations;
      this.translationsLoaded = true;

      console.log('✅ Translations loaded successfully', {
        fr: Object.keys(this.translations['fr']).length,
        ar: Object.keys(this.translations['ar']).length,
      });
    } catch (error) {
      console.error('❌ Error loading translations:', error);
    }
  }

  /**
   * Get current language
   */
  getCurrentLanguage(): Language {
    return this.currentLanguageSubject.value;
  }

  /**
   * Set current language
   */
  setLanguage(lang: Language): void {
    localStorage.setItem('language', lang);
    this.currentLanguageSubject.next(lang);
  }

  /**
   * Get translation for a key
   */
  translate(key: string, lang?: Language): string {
    // If translations not loaded yet, return the key
    if (!this.translationsLoaded) {
      console.warn('⚠️ Translations not loaded yet, returning key:', key);
      return key;
    }

    const currentLang = lang || this.getCurrentLanguage();
    const translations = this.translations[currentLang];

    if (!translations) {
      console.warn('⚠️ No translations found for language:', currentLang);
      return key;
    }

    // Support nested keys like 'admin.cycles.title'
    const keys = key.split('.');
    let value: any = translations;

    for (const k of keys) {
      value = value?.[k];
    }

    if (value === undefined || value === null) {
      console.warn('⚠️ Translation not found for key:', key, 'in language:', currentLang);
      return key;
    }

    return value;
  }

  /**
   * Set translations for a language
   */
  setTranslations(lang: Language, translations: any): void {
    this.translations[lang] = translations;
  }

  /**
   * Check if current language is RTL
   */
  isRTL(): boolean {
    return this.getCurrentLanguage() === 'ar';
  }
}
