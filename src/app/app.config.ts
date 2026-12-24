import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';

/** Providers for the demo. */
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners()],
};
