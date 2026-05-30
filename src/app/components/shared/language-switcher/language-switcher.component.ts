import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslationService, Language } from '../../../services/translation.service';

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="language-switcher">
      <span class="switcher-label">LANG</span>
      <div class="switcher-buttons">
        <button
          class="lang-btn"
          [class.active]="currentLanguage === 'fr'"
          (click)="switchLanguage('fr')"
          title="Français"
        >
          FR
        </button>
        <button
          class="lang-btn"
          [class.active]="currentLanguage === 'ar'"
          (click)="switchLanguage('ar')"
          title="العربية"
        >
          ع
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .language-switcher {
        display: inline-flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.45rem 0.75rem;
        border-radius: 999px;
        background: #f8fafc;
        border: 1px solid rgba(15, 23, 42, 0.08);
        box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
      }

      .switcher-label {
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.18em;
        color: #475569;
        text-transform: uppercase;
      }

      .switcher-buttons {
        display: inline-flex;
        gap: 0.25rem;
        padding: 0.15rem;
        background: white;
        border-radius: 999px;
        box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.05);
      }

      .lang-btn {
        width: 42px;
        height: 42px;
        border: none;
        background: transparent;
        color: #475569;
        border-radius: 999px;
        cursor: pointer;
        font-weight: 700;
        font-size: 0.9rem;
        transition: all 0.18s ease;
      }

      .lang-btn:hover {
        background: #f1f5f9;
        color: #1f2937;
      }

      .lang-btn.active {
        background: linear-gradient(135deg, #1b3a5c 0%, #1e8e87 100%);
        color: white;
        box-shadow: 0 8px 18px rgba(30, 64, 175, 0.16);
      }

      .lang-btn:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.25);
      }
    `,
  ],
})
export class LanguageSwitcherComponent {
  currentLanguage: Language = 'fr';

  constructor(private translationService: TranslationService) {
    this.translationService.currentLanguage$.subscribe((lang) => {
      this.currentLanguage = lang;
    });
  }

  switchLanguage(lang: Language): void {
    this.translationService.setLanguage(lang);
  }
}
