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

  selectedFromDate: string = '';
  selectedToDate: string = '';

  id = '';
  selectedMovie = '';
  recordDate = '';
  remark = '';
  mode = 'New';

  movieList: any[] = [];

  expenseOptions = [
    'ဘနိုင်းသယ်စရိတ်',
    'အထက်မြန်မာပြည် တစ်ခြားနယ်ရုံများ ဘနိုင်းပို့',
    'တစ်ပြည်လုံး ဘနိုင်းရိုက် ကုန်ကျစရိတ်',
    'Show ပွဲအတွက် ကန်တော့ပွဲ',
    'ကိုပုလဲ ရုံဆင်ဘုတ်ချိတ်',
    '(ပ) ပတ်',
    '(ဒု) ပတ်',
    'ကိုယ်စားလှယ်',
    '(၂ရုံ)ကိုယ်စားလှယ်',
    'ညပွဲ ဦးဌေးအောင် အဖွဲ့ပြန်စရိတ်',
  ];

  expenseText = '';
  expenseAmount: number | null = null;
  expenseList: {
    fromDate: string;
    toDate: string;
    text: string;
    amount: number | null;
  }[] = [];

  selectedCategory = '';
  selectedCity = '';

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
              toDate: item.ToDate ? this.formatDate(item.ToDate) : '',
              text: item.Title,
              amount: item.Amount,
            }));

            this.sortExpenseList();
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
          this.cinemaList = response.data.sort((a: any, b: any) =>
            a.CinemaName.localeCompare(b.CinemaName),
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
            this.id = id;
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

  get filteredCinemaList(): any[] {
    return this.cinemaList.filter(
      (x) =>
        (!this.selectedCategory ||
          x.CategoryNameEng === this.selectedCategory) &&
        (!this.selectedCity || x.CityName === this.selectedCity),
    );
  }

  get categories(): string[] {
    return [...new Set(this.cinemaList.map((x) => x.CategoryNameEng))];
  }

  get cities(): string[] {
    let list = this.cinemaList;

    if (this.selectedCategory) {
      list = list.filter((x) => x.CategoryNameEng === this.selectedCategory);
    }

    return [...new Set(list.map((x) => x.CityName))];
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

    this.sortExpenseList();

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
      ID: this.id,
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

  sortExpenseList(): void {
    this.expenseList.sort(
      (a, b) => new Date(a.fromDate).getTime() - new Date(b.fromDate).getTime(),
    );
  }
}
