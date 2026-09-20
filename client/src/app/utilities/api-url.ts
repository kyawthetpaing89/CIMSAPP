import { environment } from '../../environments/environment';

export const ApiUrls = {
  baseUrl: environment.baseUrl,
  endpoints: {
    user_login: 'UserApi/login',
    user_refreshtoken: 'UserApi/refreshtoken',
    user_logout: 'UserApi/logout',
    cinema_get: 'CinemaApi/get',
    movie_get: 'MovieApi/get',
    movie_process: 'MovieApi/movieprocess',
    movie_activeflgchange: 'MovieApi/movieactiveflgchange',
    movie_getshowplan: 'MovieApi/getmovieshowplan',
    movie_getincomeshowplan: 'MovieApi/getmovieincomeshowplan',
    movie_incomeprocess: 'MovieApi/movieincomeprocess',
    movie_getshowplandetail: 'MovieApi/getmovieshowplandetail',
    movie_showplanprocess: 'MovieApi/movieshowplanprocess',
    movie_expensesprocess: 'MovieApi/movieexpensesprocess',
    movie_getmovieexpenses: 'MovieApi/getmovieexpenses',
    movie_getmovieexpensesdetail: 'MovieApi/getmovieexpensesdetail',
    movie_incomebygroup: 'MovieApi/movieincomebygroup',
    agent_get: 'AgentApi/get',
    ticketagents_process: 'TicketApi/ticketagentsprocess',
    ticketagentsdetail_select: 'TicketApi/ticketagentsdetailselect',
    ticketbookies_directprocess: 'TicketApi/ticketbookiesdirectsprocess',
    ticketSignalR: 'hubs/ticket',
  },
};
