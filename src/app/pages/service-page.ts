import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { FREELANCER_CONTENT } from '../core/content/freelancer.content';
import { ServiceHero } from './components/service-hero/service-hero';

/**
*Displays the selected service page.
*/
@Component({
  selector: 'app-service-page',
  imports: [ServiceHero],
  templateUrl: './service-page.html',
  styleUrl: './service-page.scss'
})
export class ServicePage {
  private readonly route = inject(ActivatedRoute);

  readonly serviceId = toSignal(
    this.route.paramMap.pipe(
      map(params => params.get('serviceId'))
    ),
    { initialValue: this.route.snapshot.paramMap.get('serviceId') }
  );

  readonly service = computed(() =>
    FREELANCER_CONTENT.services.items.find(
      item => item.id === this.serviceId()
    )
  );
}