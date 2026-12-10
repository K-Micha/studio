import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { ServicePage } from './pages/service-page';

/**
*Provides an empty route for the existing home page.
*/
@Component({
  selector: 'app-home-route',
  template: ''
})
class HomeRoute { }

export const routes: Routes = [
  { path: '', component: HomeRoute, pathMatch: 'full' },
  { path: ':serviceId', component: ServicePage }
];