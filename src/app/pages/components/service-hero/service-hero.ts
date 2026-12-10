import { Component, inject, input } from '@angular/core';
import { ChatService } from '../../../shared/chat/chat';

export type ServiceHeroData = {
  title: string;
  description: string;
  image: string;
};

/**
*Displays the hero section of a service.
*/
@Component({
  selector: 'app-service-hero',
  imports: [],
  templateUrl: './service-hero.html',
  styleUrl: './service-hero.scss'
})
export class ServiceHero {
  readonly service = input.required<ServiceHeroData>();
  readonly chat = inject(ChatService);
}