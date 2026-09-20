import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiUrls } from '../utilities/api-url';
import { ApiService } from './api-service';

@Injectable({
  providedIn: 'root',
})
export class AgentService {
  private apiservice = inject(ApiService);

  get(model: any): Observable<any> {
    return this.apiservice.request(ApiUrls.endpoints.agent_get, 'POST', model);
  }
}
