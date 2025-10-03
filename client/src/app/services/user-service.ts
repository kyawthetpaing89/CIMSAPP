import { inject, Injectable } from '@angular/core';
import {
  BehaviorSubject,
  catchError,
  filter,
  finalize,
  map,
  Observable,
  take,
  tap,
  throwError,
} from 'rxjs';
import { ApiService } from './api-service';
import { ApiUrls } from '../utilities/api-url';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiservice = inject(ApiService);
  private router = inject(Router);

  private isRefreshing = false;
  private refreshTokenSubject = new BehaviorSubject<string | null>(null);
  private accessTokenSubject = new BehaviorSubject<string | null>(null);
  private accessToken: string | null = null;

  constructor() {
    const storedAccessToken = localStorage.getItem('cims-accessToken');
    if (storedAccessToken) {
      this.accessToken = storedAccessToken;
      this.accessTokenSubject.next(this.accessToken);
    }
  }

  login(model: any): Observable<any> {
    return this.apiservice
      .request(ApiUrls.endpoints.user_login, 'POST', model)
      .pipe(
        map((response) => {
          if (response.status && response.data.accessToken) {
            this.accessToken = response.data.accessToken;
            this.accessTokenSubject.next(this.accessToken);

            localStorage.setItem('cims-accessToken', response.data.accessToken);
            localStorage.setItem(
              'cims-user',
              JSON.stringify(response.data.user)
            );
          }
          return response;
        }),
        catchError((error) => {
          return throwError(() => error);
        })
      );
  }

  getAccessToken(): Observable<string | null> {
    return this.accessTokenSubject.asObservable();
  }

  refreshToken(): Observable<any> {
    if (this.isRefreshing) {
      return this.refreshTokenSubject.pipe(
        filter((token) => token !== null),
        take(1)
      );
    }

    this.isRefreshing = true;

    const _model = {
      DeviceID: localStorage.getItem('device-id'),
    };
    return this.apiservice
      .request(ApiUrls.endpoints.user_refreshtoken, 'POST', _model)
      .pipe(
        tap((response) => {
          if (response.status) {
            localStorage.setItem('cims-accessToken', response.data.accessToken);
            this.refreshTokenSubject.next(response.data.accessToken);
          }
        }),
        catchError((error) => {
          console.log(error);
          this.refreshTokenSubject.next(null);
          return throwError(
            () => new Error('Refresh token failed, logging out.')
          );
        }),
        finalize(() => {
          this.isRefreshing = false;
        })
      );
  }

  logout(): void {
    this.apiservice.request(ApiUrls.endpoints.user_logout, 'GET').subscribe({
      next: () => {
        this.router.navigate(['/users/login']);
      },
      error: (error) => {
        this.router.navigate(['/users/login']);
      },
    });

    this.accessToken = null;
    this.accessTokenSubject.next(null); // Clear the BehaviorSubject
    localStorage.removeItem('cims-accessToken'); // Remove from localStorage
    localStorage.removeItem('cims-user'); // Remove user info from localStorage
  }
}
