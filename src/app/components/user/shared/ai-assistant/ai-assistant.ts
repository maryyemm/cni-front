import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface RecommendationItem {
  id: number;
  num_act: string;
  theme: string;
  date_deb: string;
  date_fin: string;
  for1?: string;
  for2?: string;
  for3?: string;
  num_salle?: string;
  statut?: string;
  image?: string;
  score: number;
  reason: string;
}

interface FormationModule {
  id: number;
  titre: string;
  description?: string;
  ordre?: number;
  is_terminee?: number;
  note_moyenne?: number;
}

interface SelectedFormationDetails {
  id: number;
  num_act?: string;
  theme?: string;
  date_deb?: string;
  date_fin?: string;
  statut?: string;
  score: number;
  reason?: string;
  num_salle?: string;
  image?: string;
  duration_days?: number;
  formateurs: string[];
  modules: FormationModule[];
}

interface AiReply {
  success: boolean;
  source: 'gemini' | 'heuristic';
  summary: string;
  recommendations: RecommendationItem[];
  selected_formation_details?: SelectedFormationDetails | null;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  recommendations?: RecommendationItem[];
  selectedFormationDetails?: SelectedFormationDetails | null;
}

@Component({
  selector: 'app-student-ai-assistant',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ai-assistant.html',
  styleUrls: ['./ai-assistant.css'],
})
export class StudentAiAssistantComponent {
  private apiUrl = 'http://localhost:5000/api/ai/recommend-formations';

  isOpen = false;
  isLoading = false;
  inputText = '';
  messages: ChatMessage[] = [
    {
      role: 'assistant',
      text: 'Salut, je peux vous recommander les meilleures formations selon votre profil. Posez votre question.',
    },
  ];

  constructor(private http: HttpClient) {}

  toggle(): void {
    this.isOpen = !this.isOpen;
  }

  send(): void {
    const question = this.inputText.trim();
    if (!question || this.isLoading) return;

    this.messages.push({ role: 'user', text: question });
    this.inputText = '';
    this.isLoading = true;

    this.http.post<AiReply>(this.apiUrl, { question }).subscribe({
      next: (reply) => {
        this.isLoading = false;
        if (!reply.success) {
          this.messages.push({
            role: 'assistant',
            text: 'Je n\'ai pas pu générer une recommandation maintenant.',
          });
          return;
        }

        this.messages.push({
          role: 'assistant',
          text: reply.summary,
          recommendations: reply.recommendations,
          selectedFormationDetails: reply.selected_formation_details || null,
        });
      },
      error: (err) => {
        this.isLoading = false;
        const message = err?.error?.message || 'Erreur IA. Veuillez réessayer.';
        this.messages.push({ role: 'assistant', text: message });
      },
    });
  }

  onEnter(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.send();
    }
  }

  getFormateurs(item: RecommendationItem): string {
    return [item.for1, item.for2, item.for3].filter(Boolean).join(', ');
  }
}
