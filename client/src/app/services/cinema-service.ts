import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiUrls } from '../utilities/api-url';
import { ApiService } from './api-service';

@Injectable({
  providedIn: 'root',
})
export class CinemaService {
  private apiservice = inject(ApiService);

  get(model: any): Observable<any> {
    return this.apiservice.request(ApiUrls.endpoints.cinema_get, 'POST', model);
  }
}
