import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    // Carga perezosa (lazy loading) de la página principal: el componente
    // sólo se descarga cuando se navega a esta ruta.
    loadComponent: () =>
      import('./pages/home/home.page').then(m => m.HomePage)
  }
];
