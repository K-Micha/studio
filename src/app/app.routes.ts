import { Component } from '@angular/core';
import { CanActivateFn, Routes } from '@angular/router';
import { ServicePage } from './pages/service-page/service-page';

/**
*Provides an empty route for the existing home page.
*/
@Component({
    selector: 'app-home-route',
    template: ''
})
class HomeRoute { }

/**
*Delays test navigation so the service loader is visible.
*@returns Navigation permission after the test delay.
*/
const serviceTestDelay: CanActivateFn = () =>
    new Promise(resolve => setTimeout(() => resolve(true), 2000));

export const routes: Routes = [
    {
        path: '',
        component: HomeRoute,
        pathMatch: 'full'
    },
    {
        path: ':serviceId',
        component: ServicePage,
        canActivate: [serviceTestDelay]
    }
];