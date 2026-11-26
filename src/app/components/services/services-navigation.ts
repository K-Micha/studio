import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

/**
*Handles service navigation and prevents duplicate requests.
*/
@Injectable()
export class ServicesNavigation {
    private readonly router = inject(Router);

    readonly loadingServiceId = signal<string | null>(null);

/**
*Starts navigation for an ordinary service link click.
*@param event - Service link click event.
*@param id - Selected service identifier.
*/
    navigate(event: MouseEvent, id: string): void {
        if (this.loadingServiceId() !== null) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        if (event.button !== 0 || event.altKey || event.ctrlKey) return;
        if (event.metaKey || event.shiftKey) return;
        event.preventDefault();
        event.stopPropagation();
        this.loadingServiceId.set(id);
        void this.openService(id);
    }

/**
*Navigates to the selected service and restores the loading state.
*@param id - Selected service identifier.
*/
    private async openService(id: string): Promise<void> {
        try {
            const success = await this.router.navigateByUrl('/' + encodeURIComponent(id));
            if (!success) console.warn('Service navigation cancelled:', id);
        } catch (error: unknown) {
            console.error('Service navigation failed:', error);
        } finally {
            this.loadingServiceId.set(null);
        }
    }
}
