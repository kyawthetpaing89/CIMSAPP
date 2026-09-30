import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { MovieService } from '../../../services/movie-service';
import { Title } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DialogService } from '../../../services/dialog-service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-movie-expense',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './movie-expense.component.html',
  styleUrl: './movie-expense.component.scss',
})
export class MovieExpenseComponent {
  movieservice = inject(MovieService);
  titleservice = inject(Title);
  dialogservice = inject(DialogService);

  expenseList: any[] = [];

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.titleservice.setTitle('ရုပ်ရှင်အသုံးစရိတ်စာရင်း');
    this.getMovieExpenseList();
  }

  getMovieExpenseList() {
    const _model = {
      MovieCD: null
    };

    this.movieservice.getmovieexpenses(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.expenseList = response.data;

          this.cdr.detectChanges();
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
}
