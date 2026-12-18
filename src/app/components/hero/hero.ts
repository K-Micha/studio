import { Component, inject, input } from '@angular/core';
import { WebsiteContentService } from '../../core/website-content.service';
import { WebsiteModeService } from '../../core/website-mode.service';
import { FREELANCER_CONTENT } from '../../core/content/freelancer.content';
import { ChatService } from '../../shared/chat/chat';
import { Icons } from '../../shared/icons/icons';
import { MessageCircle } from '../../shared/icons/message-circle/message-circle';

type ServiceItem = (typeof FREELANCER_CONTENT.services.items)[number];

/**
*Displays the home hero or the selected freelancer service hero.
*/
@Component({
  selector: 'app-hero',
  imports: [Icons, MessageCircle],
  templateUrl: './hero.html',
  styleUrl: './hero.scss'
})
export class Hero {
  private readonly content = inject(WebsiteContentService);

  readonly mode = inject(WebsiteModeService);
  readonly chat = inject(ChatService);
  readonly hero = this.content.hero;
  readonly service = input<ServiceItem>();
}