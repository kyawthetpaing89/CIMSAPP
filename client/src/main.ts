import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AuthInterceptor } from './app/utilities/auth-interceptor';
import { routes } from './app/app.routes';
import { provideAnimations } from '@angular/platform-browser/animations';
import { isDevMode } from '@angular/core';

function provideAnimationsAsync() {
  return provideAnimations();
}

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(),
    provideRouter(routes),
    provideAnimationsAsync(),
    provideHttpClient(withInterceptors([AuthInterceptor])),
  ],
}).catch((err) => console.error(err));
