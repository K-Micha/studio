import { Component, inject } from '@angular/core';
import { ChatService } from '../chat';


/**
*Provides the minimized chat shortcut.
*/
@Component({
  selector: 'app-chat-bubble',
  imports: [],
  templateUrl: './chat-bubble.html',
  styleUrl: './chat-bubble.scss'
})
export class ChatBubble {
  readonly chat = inject(ChatService);
}