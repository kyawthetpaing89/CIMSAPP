import { Routes } from '@angular/router';
import { LoginComponent } from './pages/users/login/login.component';
import { MovieIncomeentryComponent } from './pages/movie/movie-incomeentry/movie-incomeentry.component';
import { LayoutComponent } from './pages/layout/layout.component';
import { MoviereportComponent } from './pages/report/moviereport/moviereport.component';
import { MovieShowlistComponent } from './pages/movie/movie-showlist/movie-showlist.component';
import { MovieListComponent } from './pages/movie/movie-list/movie-list.component';
import { MovieExpenseDetailComponent } from './pages/movie/movie-expense-detail/movie-expense-detail.component';
import { MovieExpenseComponent } from './pages/movie/movie-expense/movie-expense.component';

export const routes: Routes = [
  {
    path: 'movie',
    component: LayoutComponent,
    children: [
      { path: 'incomeentry', component: MovieIncomeentryComponent },
      { path: 'showlist', component: MovieShowlistComponent },
      { path: 'movielist', component: MovieListComponent },
      { path: 'movieexpense', component: MovieExpenseComponent },
      { path: 'movieexpensedetail', component: MovieExpenseDetailComponent },
    ],
  },
  {
    path: 'report',
    component: LayoutComponent,
    children: [{ path: 'moviereport', component: MoviereportComponent }],
  },
  {
    path: 'users',
    children: [{ path: 'login', component: LoginComponent }],
  },
  { path: '', redirectTo: 'users/login', pathMatch: 'full' },
  { path: '**', redirectTo: 'users/login' },
];
