import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiUrls } from '../utilities/api-url';
import { ApiService } from './api-service';

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private apiservice = inject(ApiService);

  ticketagentsprocess(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.ticketagents_process,
      'POST',
      model
    );
  }

  getticketagentsdetails(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.ticketagentsdetail_select,
      'POST',
      model
    );
  }

  ticketbookiesdirectprocess(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.ticketbookies_directprocess,
      'POST',
      model
    );
  }
}
