import { RouterOutlet } from '@angular/router';
import { Header } from './components/header/header';
import { BurgerOverlay } from './components/burger-overlay/burger-overlay';
import { DemoAside } from './demo/demo-aside/demo-aside';
import { ChatBubble } from './shared/chat/chat-bubble/chat-bubble';
import { ChatOverlay } from './shared/chat/chat-overlay/chat-overlay';

/**
*Defines components shared by all website types.
*/
export const SHARED_IMPORTS = [
    RouterOutlet,
    Header,
    BurgerOverlay,
    DemoAside,
    ChatBubble,
    ChatOverlay
];

/**
*Defines eagerly loaded freelancer components.
*/
export const FREELANCER_IMPORTS = [];

/**
*Defines components used by single-studio websites.
*/
export const STUDIO_IMPORTS = [];

/**
*Defines components used by multi-studio websites.
*/
export const MULTI_STUDIO_IMPORTS = [];