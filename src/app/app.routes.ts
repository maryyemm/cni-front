import { Routes } from '@angular/router';
import { SignupComponent } from './components/signup/signup';
import { LoginComponent } from './components/login/login';
import { LandingComponent } from './components/landing/landing';
import { ResetPasswordComponent } from './components/reset-password/reset-password';
import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';

// Admin Components
import { AdminDashboardComponent } from './components/admin/dashboard/dashboard';
import { AdminCyclesComponent } from './components/admin/cycles/cycles';
import { AdminFormateursComponent } from './components/admin/formateurs/formateurs';
import { AdminParticipantsComponent } from './components/admin/participants/participants';
import { AdminEtudiantsComponent } from './components/admin/etudiants/etudiants';

// User Components
import { UserDashboardComponent } from './components/user/dashboard/dashboard';
import { UserFormationsComponent } from './components/user/formations/formations';
import { UserInscriptionsComponent } from './components/user/inscriptions/inscriptions';
import { UserProfileComponent } from './components/user/profile/profile';
import { FormateurDashboardComponent } from './components/formateur/dashboard/dashboard';
import { FormateurProfileComponent } from './components/formateur/profile/profile';
import { FormateurFormationsComponent } from './components/formateur/formations/formations';
import { FormateurParticipantsComponent } from './components/formateur/participants/participants';
import { FormateurSupportCoursComponent } from './components/formateur/support-cours/support-cours';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'unauthorized', redirectTo: '/', pathMatch: 'full' },

  // Admin Routes
  {
    path: 'admin',
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'admin' },
    children: [
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'cycles', component: AdminCyclesComponent },
      { path: 'formateurs', component: AdminFormateursComponent },
      { path: 'participants', component: AdminParticipantsComponent },
      { path: 'etudiants', component: AdminEtudiantsComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },

  // User Routes
  {
    path: 'user',
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'user' },
    children: [
      { path: 'dashboard', component: UserDashboardComponent },
      { path: 'formations', component: UserFormationsComponent },
      { path: 'inscriptions', component: UserInscriptionsComponent },
      { path: 'profile', component: UserProfileComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  {
    path: 'formateur',
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'formateur' },
    children: [
      { path: 'dashboard', component: FormateurDashboardComponent },
      { path: 'formations', component: FormateurFormationsComponent },
      { path: 'participants', component: FormateurParticipantsComponent },
      { path: 'support-cours', component: FormateurSupportCoursComponent },
      { path: 'profile', component: FormateurProfileComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: '/' },
];
