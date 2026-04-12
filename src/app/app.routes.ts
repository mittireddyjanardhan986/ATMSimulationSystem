import { Routes } from '@angular/router';
import { AtmMainComponent } from './components/atm-main/atm-main.component';
import { LanguageSelectionComponent } from './components/language-selection/language-selection.component';
import { AtmMenuComponent } from './components/atm-menu/atm-menu.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { authGuard } from './guards/auth/auth.guard';
import { roleGuard } from './guards/role/role.guard';

export const routes: Routes = [
  { path: '', component: AtmMainComponent },
  { path: 'language', component: LanguageSelectionComponent },
  { path: 'menu', component: AtmMenuComponent },
  { 
    path: 'admin', 
    component: AdminDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin', 'Manager'] }
  },
  { path: '**', redirectTo: '' }
];