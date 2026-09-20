import { Component, inject } from '@angular/core';
import { MovieService } from '../../../services/movie-service';
import { DialogService } from '../../../services/dialog-service';
import { Title } from '@angular/platform-browser';
import { MovieRegisterComponent } from '../../dialog/movie/movie-register/movie-register.component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-movie-list',
  imports: [],
  templateUrl: './movie-list.component.html',
  styleUrl: './movie-list.component.scss',
})
export class MovieListComponent {
  movieservice = inject(MovieService);
  dialogservice = inject(DialogService);
  titleservice = inject(Title);

  private dialog = inject(MatDialog);

  movieLoading: boolean = false;
  movieData: any[] = [];

  ngOnInit(): void {
    this.titleservice.setTitle('ဝင်ငွေစာရင်း');
    this.getMovie();
  }

  getMovie() {
    this.movieLoading = true;
    const _model = {};

    this.movieservice
      .get(_model)
      .pipe(
        finalize(() => {
          this.movieLoading = false;
        })
      )
      .subscribe({
        next: (response) => {
          if (response.status) {
            debugger;
            this.movieData = response.data;
          }
        },
        error: (error) => {
          const htmlContent = `
        <p>${error.message || 'An unknown error occurred.'}</p>
        `;

          this.dialogservice.showMessage('Error', htmlContent);
        },
      });
  }

  onActiveChange(row: any) {
    const user = JSON.parse(localStorage.getItem('cims-user') || '{}');

    const _model = {
      MovieCD: row.MovieCD,
      ActiveFlg: row.ActiveFlg ? '0' : '1',
      UserCD: user.loginID,
    };

    this.movieservice.movieactiveflgchange(_model).subscribe({
      next: (response) => {},
      error: (error) => {
        const htmlContent = `
        <p>${error.message || 'An unknown error occurred.'}</p>
        `;
      },
    });
  }

  openRegisterDialog(mode: string, row: any): void {
    const param = {
      Mode: mode,
      MovieCD: row.MovieCD?.toString() || '',
      MovieName: row.MovieName?.toString() || '',
      ActiveFlg: row.ActiveFlg ?? true,
    };

    const dialogRef = this.dialog.open(MovieRegisterComponent, {
      data: param,
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        this.getMovie();
      }
    });
  }

  deleteMovie(row: any) {
    this.dialogservice
      .showConfirm('အတည်ပြုခြင်း', 'ဖျက်ရန်သေချာပါသလား?')
      .subscribe((result) => {
        if (result) {
          const user = JSON.parse(localStorage.getItem('cims-user') || '{}');

          const _model = {
            Mode: 'Delete',
            MovieCD: row.MovieCD,
            MovieName: row.MovieName,
            ActiveFlg: row.ActiveFlg,
            LoginID: user.loginID,
          };

          this.movieservice.movieprocess(_model).subscribe({
            next: (response) => {
              if (response.status) {
                const htmlContent = `
                <p>${response.data[0].MessageText}</p>`;

                this.dialogservice.showMessage('Success', htmlContent);
              }
            },
            error: (error) => {
              const htmlContent = `
        <p>${error.message || 'An unknown error occurred.'}</p>
        `;
            },
          });
        }
      });
  }
}
