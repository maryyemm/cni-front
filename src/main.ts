import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
// main.ts ou console du navigateur
localStorage.setItem('user', JSON.stringify({
  email: 'test@example.com',
  password: '123456',
  role: 'etudiant' // ou 'formateur'
}));