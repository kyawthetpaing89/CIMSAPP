import { environment } from '../../environments/environment';

export const ApiUrls = {
  baseUrl: environment.baseUrl,
  endpoints: {
    user_login: 'UserApi/login',
    user_refreshtoken: 'UserApi/refreshtoken',
    user_logout: 'UserApi/logout',
    movie_get: 'MovieApi/get',
    movie_getshowplan: 'MovieApi/getmovieshowplan',
    movie_getincomeshowplan: 'MovieApi/getmovieincomeshowplan',
    movie_incomeprocess: 'MovieApi/movieincomeprocess',
    movie_getshowplandetail: 'MovieApi/getmovieshowplandetail',
    movie_showplanprocess: 'MovieApi/movieshowplanprocess',
    movie_incomebygroup: 'MovieApi/movieincomebygroup',
  },
};
