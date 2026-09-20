import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiUrls } from '../utilities/api-url';
import { ApiService } from './api-service';

@Injectable({
  providedIn: 'root',
})
export class MovieService {
  private apiservice = inject(ApiService);

  get(model: any): Observable<any> {
    return this.apiservice.request(ApiUrls.endpoints.movie_get, 'POST', model);
  }

  movieprocess(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.movie_process,
      'POST',
      model,
    );
  }

  movieactiveflgchange(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.movie_activeflgchange,
      'POST',
      model,
    );
  }

  getshowplan(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.movie_getshowplan,
      'POST',
      model,
    );
  }

  getincomeshowplan(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.movie_getincomeshowplan,
      'POST',
      model,
    );
  }

  incomeprocess(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.movie_incomeprocess,
      'POST',
      model,
    );
  }

  getmovieshowplandetail(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.movie_getshowplandetail,
      'POST',
      model,
    );
  }

  movieshowplanprocess(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.movie_showplanprocess,
      'POST',
      model,
    );
  }

  movieexpensesprocess(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.movie_expensesprocess,
      'POST',
      model,
    );
  }

  getmovieexpenses(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.movie_getmovieexpenses,
      'POST',
      model,
    );
  }

  getmovieexpensesdetail(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.movie_getmovieexpensesdetail,
      'POST',
      model,
    );
  }

  getmovieincomebygroup(model: any): Observable<any> {
    return this.apiservice.request(
      ApiUrls.endpoints.movie_incomebygroup,
      'POST',
      model,
    );
  }
}
