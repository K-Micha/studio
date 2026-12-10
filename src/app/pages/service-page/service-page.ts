import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

/**
*Displays the temporary service navigation test page.
*/
@Component({
    selector: 'app-service-page',
    imports: [RouterLink],
    templateUrl: './service-page.html',
    styleUrl: './service-page.scss'
})
export class ServicePage {
    private readonly route = inject(ActivatedRoute);

    readonly serviceId = this.route.snapshot.paramMap.get('serviceId') ?? 'service';
}
