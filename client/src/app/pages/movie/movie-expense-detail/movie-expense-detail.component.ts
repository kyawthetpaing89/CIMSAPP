import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MovieService } from '../../../services/movie-service';
import { CinemaService } from '../../../services/cinema-service';
import { DialogService } from '../../../services/dialog-service';
import { Title } from '@angular/platform-browser';
import flatpickr from 'flatpickr';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-movie-expense-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './movie-expense-detail.component.html',
  styleUrl: './movie-expense-detail.component.scss',
})
export class MovieExpenseDetailComponent {
  movieservice = inject(MovieService);
  cinemaservice = inject(CinemaService);
  dialogservice = inject(DialogService);
  titleservice = inject(Title);
  route = inject(ActivatedRoute);

  cinemaList: any[] = [];
  groupedCinemaList: { [key: string]: any[] } = {};
  objectKeys = Object.keys;

  selectedFromDate: string = '';
  selectedToDate: string = '';

  selectedMovie = '';
  recordDate = '';
  remark = '';
  mode = 'New';

  movieList: any[] = [];

  expenseText = '';
  expenseAmount: number | null = null;
  expenseList: {
    fromDate: string;
    toDate: string;
    text: string;
    amount: number | null;
  }[] = [];

  constructor(private cdr: ChangeDetectorRef) {}

  ngAfterViewInit() {
    flatpickr('#fromdate', {
      dateFormat: 'd M Y', // Format: 02 Apr 2024
      allowInput: false,
      onChange: (selectedDates, dateStr) => {
        this.selectedFromDate = dateStr;
        this.cdr.detectChanges(); // Ensures UI updates in Angular
      },
    });

    flatpickr('#todate', {
      dateFormat: 'd M Y',
      allowInput: false,
      onChange: (selectedDates, dateStr) => {
        this.selectedToDate = dateStr;
        this.cdr.detectChanges();
      },
    });

    flatpickr('#recorddate', {
      dateFormat: 'd M Y',
      allowInput: false,
      onChange: (selectedDates, dateStr) => {
        this.recordDate = dateStr;
        this.cdr.detectChanges();
      },
    });
  }

  ngOnInit(): void {
    this.titleservice.setTitle('ဝင်ငွေစာရင်း');
    this.getCinemaList();
    this.getMovie();
  }

  getMovieExpenseDetails(id: string): void {
    const model = {
      ID: id,
    };

    this.movieservice.getmovieexpensesdetail(model).subscribe({
      next: (response) => {
        if (response.status) {
          const data = response.data;

          if (data.length > 0) {
            this.selectedMovie = data[0].MovieCD;
            this.recordDate = this.formatDate(data[0].RecordDate);
            this.remark = data[0].Remark;

            this.expenseList = data.map((item: any) => ({
              fromDate: this.formatDate(item.FromDate),
              toDate: this.formatDate(item.ToDate),
              text: item.Title,
              amount: item.Amount,
            }));
          }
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

  formatDate(date: string): string {
    const d = new Date(date);

    const day = String(d.getDate()).padStart(2, '0');
    const month = d.toLocaleString('en-US', { month: 'short' });
    const year = d.getFullYear();

    return `${day} ${month} ${year}`;
  }

  getCinemaList() {
    const _model = {};

    this.cinemaservice.get(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.cinemaList = response.data;

          this.groupedCinemaList = this.cinemaList.reduce(
            (groups: { [key: string]: any[] }, item: any) => {
              const category = item.CategoryNameEng;

              if (!groups[category]) {
                groups[category] = [];
              }

              groups[category].push(item);

              return groups;
            },
            {},
          );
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

  getMovie() {
    const _model = {
      ActiveFlg: '1',
    };

    this.movieservice.get(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.movieList = response.data;
          if (this.movieList.length > 0) {
            this.selectedMovie = this.movieList[0].MovieCD;
          }

          const id = this.route.snapshot.queryParamMap.get('id');
          if (id) {
            this.getMovieExpenseDetails(id);
            this.mode = 'Edit';
          }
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

  selectExpense(text: string): void {
    this.expenseText = this.expenseText
      ? this.expenseText + ' | ' + text
      : text;
  }

  addExpense(): void {
    const text = this.expenseText.trim();

    if (!text) {
      return;
    }

    this.expenseList.push({
      fromDate: this.selectedFromDate,
      toDate: this.selectedToDate,
      text: text,
      amount: this.expenseAmount,
    });

    this.selectedFromDate = '';
    this.selectedToDate = '';
    this.expenseText = '';
    this.expenseAmount = null;
  }

  deleteExpense(index: number): void {
    this.expenseList.splice(index, 1);
  }

  get totalAmount(): number {
    return this.expenseList.reduce(
      (total, expense) => total + (expense.amount ?? 0),
      0,
    );
  }

  saveMovieExpense(): void {
    if (
      !this.selectedMovie ||
      !this.recordDate ||
      this.expenseList.length === 0
    ) {
      return;
    }

    const model = {
      ID: '',
      MovieCD: this.selectedMovie,
      RecordDate: this.recordDate,
      ExpenseList: JSON.stringify(this.expenseList),
      Remark: this.remark,
      Mode: this.mode,
    };

    this.movieservice.movieexpensesprocess(model).subscribe({
      next: (response) => {
        if (response.status) {
          const htmlContent = `
          <p>${response.message}</p>
          `;

          this.dialogservice.showMessage('Success', htmlContent);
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
