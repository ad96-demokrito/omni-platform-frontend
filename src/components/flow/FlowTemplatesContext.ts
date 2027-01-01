import { createContext } from 'react';
import type { WhatsAppTemplate } from '../../types';

/** The templates that can be sent, so that a step on the canvas can show what its template looks like. */
export const FlowTemplatesContext = createContext<WhatsAppTemplate[]>([]);
