import { inject } from '@angular/core';
import {
  HttpRequest,
  HttpEvent,
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpHandlerFn,
} from '@angular/common/http';
import { UserService } from '../services/user-service';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap, take } from 'rxjs/operators';
import { Router } from '@angular/router';

// Define the interceptor function
export const AuthInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {
  const userService = inject(UserService);
  const router = inject(Router);

  return userService.getAccessToken().pipe(
    take(1),
    switchMap((token) => {
      let clonedRequest = req;
      if (token) {
        clonedRequest = req.clone({
          setHeaders: { Authorization: `Bearer ${token}` },
          withCredentials: true, // Ensures cookies (refresh token) are sent
        });
      }

      return next(clonedRequest).pipe(
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401 && !req.url.includes('refreshtoken')) {
            // Handle token expiration
            return userService.refreshToken().pipe(
              switchMap((response) => {
                const newToken = response?.data?.accessToken; // Ensure correct token extraction
                if (newToken) {
                  localStorage.setItem('cims-accessToken', newToken);
                  clonedRequest = req.clone({
                    setHeaders: { Authorization: `Bearer ${newToken}` },
                    withCredentials: true,
                  });
                  return next(clonedRequest); // Retry the original request
                }

                router.navigate(['/users/login']);
                return throwError(
                  () => new Error('Cannot get new Token! Session expired')
                );
              }),
              catchError(() => {
                router.navigate(['/users/login']); // Redirect to login on refresh failure
                return throwError(() => new Error('Error! Session expired'));
              })
            );
          }
          return throwError(() => error);
        })
      );
    })
  );
};
