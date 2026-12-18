import { Component, inject, input } from '@angular/core';
import { WebsiteContentService } from '../../core/website-content.service';
import { WebsiteModeService } from '../../core/website-mode.service';
import { ChatService } from '../../shared/chat/chat';
import { Icons } from '../../shared/icons/icons';

export type ServiceHeroData = {
  title: string;
  description: string;
  image: string;
};

/**
*Displays the website hero with optional service content.
*/
@Component({
  selector: 'app-hero',
  imports: [Icons],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  readonly content = inject(WebsiteContentService);
  readonly mode = inject(WebsiteModeService);
  readonly chat = inject(ChatService);

  readonly hero = this.content.hero;
  readonly service = input<ServiceHeroData | null>(null);
}