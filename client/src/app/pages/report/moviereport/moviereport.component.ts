import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MovieService } from '../../../services/movie-service';
import { DialogService } from '../../../services/dialog-service';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import flatpickr from 'flatpickr';

@Component({
  selector: 'app-moviereport',
  imports: [CommonModule, FormsModule],
  templateUrl: './moviereport.component.html',
  styleUrl: './moviereport.component.scss',
})
export class MoviereportComponent {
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
  }

  movieservice = inject(MovieService);
  dialogservice = inject(DialogService);
  titleservice = inject(Title);

  movieList: any[] = [];
  movieshowPlanList: any[] = [];
  movieshowPlanDateList: any[] = [];
  movieincomeShowPlanList: any[] = [];
  movieincomeByGroup: any[] = [];
  movieincomeByDay: any[] = [];
  movieincomeByGroupList: any[] = [];

  expenseList: any[] = [];
  expenseDetailList: any[] = [];

  movieCategoryList: any[] = [];
  movieincomeCategoryList: any[] = [];
  leftCategories: any[] = [];
  rightCategories: any[] = [];

  movieShowPlanDetail: any[] = [];

  isEditing: { [key: string]: boolean } = {}; // Track edit state
  editedValues: { [key: string]: number } = {}; // Track Amount input values

  selectedMovie: string = '';
  selectedMovieName: string = '';
  selectedWeek: string = '';
  selectedWeekName: string = '';
  selectedDate: string = '';
  selectedType: string = '1';
  selectedFromDate: string = '';
  selectedToDate: string = '';
  selectedGroup: string = '01';
  selectedExpense: string = '1';
  selectedExpenseName: string = '';

  groupList = [
    { code: '01', name: 'Mingalar' },
    { code: '02', name: 'Junction Cineplex' },
    { code: '04', name: 'Mega Ace' },
    { code: '05', name: 'Red Radiance' },
    { code: '06', name: 'Century' },
    { code: '07', name: 'Paradiso' },
    { code: '99', name: 'Other' },
  ];

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    const now = new Date();

    const day = String(now.getDate()).padStart(2, '0'); // e.g., 12
    const month = now.toLocaleString('default', { month: 'short' }); // e.g., Jun
    const year = now.getFullYear(); // e.g., 2025

    const formattedDate = `${day} ${month} ${year}`;

    this.selectedFromDate = formattedDate;
    this.selectedToDate = formattedDate;

    this.titleservice.setTitle('Income Report');
    this.getMovie();
  }

  onMovieChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.selectedMovie = selectElement.value;
    this.selectedMovieName =
      selectElement.options[selectElement.selectedIndex].text;

    if (this.selectedType === '6') {
      this.getMovieExpenseList();
    } else {
      this.getShowPlan();
    }
  }

  onWeekChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.selectedWeek = selectElement.value;
    this.selectedWeekName =
      selectElement.options[selectElement.selectedIndex].text;
    this.bindShowDate();
  }

  onTypeChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.selectedType = selectElement.value;

    this.loadDetail();
  }

  getMovie() {
    const _model = {
      ActiveFlg: '1',
    };

    this.movieservice.get(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.movieList = response.data;
          this.selectedMovie = this.movieList[0].MovieCD;
          this.selectedMovieName = this.movieList[0].MovieName;

          if (this.selectedType === '6') {
            this.getMovieExpenseList();
          } else {
            this.getShowPlan();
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

  getMovieExpenseList() {
    const _model = {
      MovieCD: this.selectedMovie,
    };

    this.movieservice.getmovieexpenses(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.expenseList = response.data;
          if (this.expenseList.length > 0) {
            this.selectedExpense = this.expenseList[0].ID;
            this.selectedExpenseName = this.expenseList[0].DateRemark;

            this.getMovieExpenseDetails();
          }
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

  getMovieExpenseDetails(): void {
    const model = {
      ID: this.selectedExpense.toString(),
    };

    this.movieservice.getmovieexpensesdetail(model).subscribe({
      next: (response) => {
        if (response.status) {
          const data = response.data;

          if (data.length > 0) {
            this.expenseDetailList = data.map((item: any) => ({
              fromDate: this.formatDateStr(item.FromDate),
              toDate: item.ToDate ? this.formatDateStr(item.ToDate) : '',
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

  sortExpenseList(): void {
    this.expenseDetailList.sort(
      (a, b) => new Date(a.fromDate).getTime() - new Date(b.fromDate).getTime(),
    );
  }

  getShowPlan() {
    const _model = {
      MovieCD: this.selectedMovie,
    };

    this.movieservice.getshowplan(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.movieshowPlanList = response.data;
          this.findCurrentDateWeek();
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

  findCurrentDateWeek() {
    const currentDate = new Date();
    const result = this.movieshowPlanList.filter((item) => {
      // Create date objects for fromDate and toDate
      const fromDate = new Date(item.FromDate);
      const toDate = new Date(item.ToDate);

      // Strip time from currentDate, fromDate, and toDate
      const currentDateStripped = this.stripTime(new Date(currentDate));
      const fromDateStripped = this.stripTime(fromDate);
      const toDateStripped = this.stripTime(toDate);

      // Compare only the date part
      return (
        currentDateStripped >= fromDateStripped &&
        currentDateStripped <= toDateStripped
      );
    });

    if (result.length > 0) {
      this.selectedWeek = result[0].WeekNo;
      this.selectedWeekName = result[0].WeekNoText;
    } else {
      this.selectedWeek =
        this.movieshowPlanList[this.movieshowPlanList.length - 1].WeekNo;
      this.selectedWeekName =
        this.movieshowPlanList[this.movieshowPlanList.length - 1].WeekNoText;
    }

    this.bindShowDate();
  }

  bindShowDate() {
    var result = this.movieshowPlanList.find(
      (movie) => movie.WeekNo === this.selectedWeek,
    );

    const fromDate = new Date(result.FromDate);
    const toDate = new Date(result.ToDate);
    this.movieshowPlanDateList = this.generateDateRange(fromDate, toDate);

    const todayFormatted = this.formatDate(new Date());
    if (this.movieshowPlanDateList.includes(todayFormatted)) {
      this.selectedDate = todayFormatted;
    } else if (this.movieshowPlanDateList.length > 0) {
      this.selectedDate = this.movieshowPlanDateList[0];
    }

    this.getincomeshowplan();
  }

  generateDateRange(fromDate: Date, toDate: Date): string[] {
    const dateRange: string[] = [];
    let currentDate = fromDate;

    while (currentDate <= toDate) {
      dateRange.push(this.formatDate(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return dateRange;
  }

  formatDate(d: Date): string {
    const day = String(d.getDate()).padStart(2, '0');
    const month = d.toLocaleString('en-US', { month: 'short' });
    const year = d.getFullYear();

    return `${day} ${month} ${year}`;
  }

  formatDateStr(date: string): string {
    const d = new Date(date);

    const day = String(d.getDate()).padStart(2, '0');
    const month = d.toLocaleString('en-US', { month: 'short' });
    const year = d.getFullYear();

    return `${day} ${month} ${year}`;
  }

  // Utility function to strip the time part from a date
  stripTime(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  getTitle2(): string {
    var result = '';

    if (this.selectedType === '1' || this.selectedType === '5') {
      result =
        this.selectedWeekName +
        ' ( ' +
        this.selectedDate +
        ' နေ့ ) ' +
        ' ဝင်ငွေ စာရင်း';
    } else if (this.selectedType === '6') {
      result = this.selectedExpenseName;
    } else if (this.selectedType === '2') {
      var data = this.movieshowPlanList.find(
        (movie) => movie.WeekNo === this.selectedWeek,
      );

      const fromDate = new Date(data.FromDate);
      const toDate = new Date(data.ToDate);

      const fromDateStripped = this.formatDate(this.stripTime(fromDate));
      const toDateStripped = this.formatDate(this.stripTime(toDate));

      result =
        this.selectedWeekName +
        ' ( ' +
        fromDateStripped +
        ' မှ ' +
        toDateStripped +
        ' ) ရုံအုပ်စုလိုက် ဝင်ငွေစာရင်း';
    } else if (this.selectedType === '3') {
      var data = this.movieshowPlanList.find(
        (movie) => movie.WeekNo === this.selectedWeek,
      );

      const fromDate = new Date(data.FromDate);
      const toDate = new Date(data.ToDate);

      const fromDateStripped = this.formatDate(this.stripTime(fromDate));
      const toDateStripped = this.formatDate(this.stripTime(toDate));

      result = `${
        this.selectedWeekName
      } (${fromDateStripped} မှ ${toDateStripped}ထိ) ပြသမည့် ${
        this.movieShowPlanDetail.filter((item) => item.IsShow === true).length
      }ရုံ  စာရင်း`;
    } else {
      const fromDate = new Date(this.selectedFromDate);
      const toDate = new Date(this.selectedToDate);

      fromDate.setHours(0, 0, 0, 0);
      toDate.setHours(0, 0, 0, 0);
      const diffTime = toDate.getTime() - fromDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

      const fromDateStripped = this.formatDate(this.stripTime(fromDate));
      const toDateStripped = this.formatDate(this.stripTime(toDate));

      const group = this.groupList.find((g) => g.code === this.selectedGroup);
      const groupName = group ? group.name : '';

      result = `(${fromDateStripped} မှ ${toDateStripped} ထိ ${diffDays}ရက် ${groupName} အုပ်စုလိုက် ဝင်ငွေစာရင်း)`;
    }
    return result;
  }

  getincomeshowplan() {
    const _model = {
      MovieCD: this.selectedMovie,
      ShowDate: this.selectedDate,
      WeekNo: this.selectedWeek,
    };

    debugger;

    this.movieservice.getincomeshowplan(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.movieincomeShowPlanList = response.data;
          this.loadDetail();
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

  loadDetail() {
    if (this.selectedType === '1' || this.selectedType === '5') {
      document.title = `${this.selectedMovieName} - ${this.selectedDate} နေ့ ဝင်ငွေ စာရင်း`;
      this.getTotalIncomeByCategory();
      this.getTotalIncomeByDay();
    } else if (this.selectedType === '2') {
      this.getCategory();
      this.getCategoryIncome();
    } else if (this.selectedType === '3') {
      document.title = `${this.selectedMovieName} - ${this.selectedWeekName} ပြသမည့် ရုံစာရင်း`;
      this.getShowPlanDetail();
    } else if (this.selectedType === '4') {
      const group = this.groupList.find((g) => g.code === this.selectedGroup);
      document.title = group ? group.name : '';
      this.getincomebygroup();
    }
  }

  getShowPlanDetail() {
    const _model = {
      MovieCD: this.selectedMovie,
      WeekNo: this.selectedWeek,
    };

    this.movieservice.getmovieshowplandetail(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.movieShowPlanDetail = response.data;
          this.distributeCategories();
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

  getFilteredShowPlanByCategory(categoryCD: string): any[] {
    return this.movieShowPlanDetail.filter(
      (m) => m.CategoryCD === categoryCD && m.IsShow === true,
    );
  }

  getUniqueCategories() {
    return this.movieShowPlanDetail.filter(
      (category, index, self) =>
        index === self.findIndex((c) => c.CategoryCD === category.CategoryCD),
    );
  }

  distributeCategories() {
    let leftCount = 0;
    let rightCount = 0;

    this.leftCategories = [];
    this.rightCategories = [];

    this.getUniqueCategories().forEach((category, index) => {
      const movieCount = this.getFilteredShowPlanByCategory(
        category.CategoryCD,
      ).length;

      if (movieCount === 0) {
        return; // Skip this category if it has no movies
      }

      if (leftCount > rightCount + movieCount) {
        this.rightCategories.push(category);
        rightCount += movieCount;
      } else {
        this.leftCategories.push(category);
        leftCount += movieCount;
      }
    });
  }

  getMoviesByCategory(categoryCD: string): any[] {
    return this.movieincomeShowPlanList.filter(
      (movie) => movie.CategoryCD === categoryCD,
    );
  }

  getCategoryIncome() {
    // Clear the movieincomeCategoryList to ensure fresh data
    this.movieincomeCategoryList = [];

    const index =
      this.movieshowPlanDateList.findIndex(
        (date) => date === this.selectedDate,
      ) + 1;

    let totalIncome = 0;
    // Iterate over movieincomeShowPlanList and calculate values
    this.movieincomeShowPlanList.forEach((item) => {
      const key = `Day${index}Total`; // Construct property name dynamically
      if (item[key]) {
        totalIncome += parseFloat(item[key].toString().replace(/,/g, '')) || 0;
      }

      // Calculate 50% of TotalIncome for both Cinema and Movie
      const cinemaPercent = 50;
      const moviePercent = 50;

      const cinemaAmount = totalIncome * 0.5; // 50% of TotalIncome
      const movieAmount = totalIncome * 0.5; // 50% of TotalIncome

      // Push the updated item with calculated values to movieincomeCategoryList
      this.movieincomeCategoryList.push({
        ...item, // Retain original properties from movieincomeShowPlanList
        CinemaPercent: cinemaPercent,
        MoviePercent: moviePercent,
        CinemaAmount: cinemaAmount.toLocaleString(),
        MovieAmount: movieAmount.toLocaleString(),
        TotalIncome: totalIncome.toLocaleString(),
      });

      this.editedValues[item.CinemaCD + '_cinema'] = 50;
      this.editedValues[item.CinemaCD + '_movie'] = 50;
    });
  }

  getCategory(): void {
    this.movieCategoryList = [
      ...new Map(
        this.movieincomeShowPlanList.map((item) => [item.CategoryCD, item]),
      ).values(),
    ];
  }

  getTotalIncomeByCategory(): void {
    this.movieincomeByGroup = [];

    this.movieincomeShowPlanList.forEach((item) => {
      if (!item?.CategoryCD) return; // Skip if CategoryCD is missing

      const amount = item.TotalIncome
        ? typeof item.TotalIncome === 'string'
          ? parseFloat(item.TotalIncome.replace(/,/g, ''))
          : item.TotalIncome
        : 0;

      // Check if the category already exists in movieincomeByGroup
      let groupIndex = this.movieincomeByGroup.findIndex(
        (g) => g.CategoryCD === item.CategoryCD,
      );

      if (groupIndex !== -1) {
        // If category exists, update the existing entry
        this.movieincomeByGroup[groupIndex].TotalIncome += amount;
        this.movieincomeByGroup[groupIndex].TotalCount += 1;
      } else {
        // If category does not exist, create a new entry
        this.movieincomeByGroup.push({
          CategoryCD: item.CategoryCD,
          CategoryName: item.CategoryNameEng,
          TotalIncome: amount,
          TotalCount: 1, // Start with 1
        });
      }
    });
  }

  getFilteredMoviesByCategory(categoryCD: string): any[] {
    return this.movieincomeCategoryList.filter(
      (m) => m.CategoryCD === categoryCD,
    );
  }

  getTotalIncomeByDay(): void {
    this.movieincomeByDay = [];

    const index = this.movieshowPlanDateList.findIndex(
      (date) => date === this.selectedDate,
    );

    if (index === 0) return;

    const date = new Date(this.selectedDate);
    date.setDate(date.getDate() - index);

    for (let i = 0; i <= index; i++) {
      const dayTotal = this.getFooterTotal(`Day${i + 1}Total`);

      this.movieincomeByDay.push({
        selectedDate: date.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        TotalIncome: dayTotal,
      });

      date.setDate(date.getDate() + 1);
    }
  }

  getincomebygroup(): void {
    const group = this.groupList.find((g) => g.code === this.selectedGroup);
    document.title = group ? group.name : '';
    this.movieincomeByGroupList = [];

    const _model = {
      MovieCD: this.selectedMovie,
      CategoryCD: this.selectedGroup,
      FromDate: this.selectedFromDate,
      ToDate: this.selectedToDate,
    };

    this.movieservice.getmovieincomebygroup(_model).subscribe({
      next: (response) => {
        debugger;
        if (response.status) {
          this.movieincomeByGroupList = response.data;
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

  getincomebygroupTotal(type: number): string {
    const total = this.movieincomeByGroupList?.reduce(
      (sum, item) => sum + Number(item.Total || 0),
      0,
    );

    if (type === 1) {
      return total?.toLocaleString();
    } else if (type === 2) {
      return total ? (total * 0.5).toLocaleString() : '0';
    }

    return total?.toLocaleString();
  }

  gettotalexpense(): string {
    const total = this.expenseDetailList?.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0,
    );

    return total?.toLocaleString();
  }

  getTotalCount(categoryCD?: string): number {
    if (!categoryCD) {
      return this.movieincomeShowPlanList.length;
    }

    return this.movieincomeShowPlanList.filter(
      (m) => m.CategoryCD === categoryCD,
    ).length;
  }

  getTotalAmount(categoryCD: string): string {
    const total = this.movieincomeShowPlanList
      .filter((m) => m?.CategoryCD === categoryCD && m?.TotalIncome != null) // Ensure valid entries
      .reduce(
        (sum, m) =>
          sum +
          (typeof m.TotalIncome === 'string'
            ? parseFloat(m.TotalIncome.replace(/,/g, ''))
            : m.TotalIncome || 0),
        0,
      ); // Convert strings to numbers

    return total.toLocaleString(); // Format result with thousand separator
  }

  getDateCount(): number {
    return (
      this.movieshowPlanDateList.findIndex(
        (date) => date === this.selectedDate,
      ) + 1
    );
  }

  getFooterTotal(day: string): string {
    const total = this.movieincomeShowPlanList
      .filter((m) => m?.[day] != null)
      .reduce(
        (sum, m) =>
          sum +
          (typeof m[day] === 'string'
            ? parseFloat(m[day].replace(/,/g, '')) // Convert comma-separated strings to numbers
            : m[day] || 0),
        0,
      );

    return total.toLocaleString(); // Return with thousand separators
  }

  getFooterCategoryTotal(col: string, categorycd: string): string {
    const total = this.movieincomeCategoryList
      .filter((m) => m?.[col] != null && m.CategoryCD === categorycd)
      .reduce(
        (sum, m) =>
          sum +
          (typeof m[col] === 'string'
            ? parseFloat(m[col].replace(/,/g, '')) // Convert comma-separated strings to numbers
            : m[col] || 0),
        0,
      );

    return total.toLocaleString(); // Return with thousand separators
  }

  getFooterTotalYesterday(): string {
    const index = this.movieshowPlanDateList.findIndex(
      (date) => date === this.selectedDate,
    );
    if (index === 0) return '0';

    return this.getFooterTotal(`Day${index}Total`);
  }

  getFooterTotalToday(): string {
    const index =
      this.movieshowPlanDateList.findIndex(
        (date) => date === this.selectedDate,
      ) + 1;

    return this.getFooterTotal(`Day${index}Total`);
  }

  printPage(): void {
    window.print();
  }

  allowOnlyNumbers(event: KeyboardEvent): void {
    const allowedKeys = [
      'Backspace',
      'Delete',
      'ArrowLeft',
      'ArrowRight',
      'Tab',
    ];
    const isAllowedKey = allowedKeys.includes(event.key);
    const isNumber = /^[0-9]$/.test(event.key);

    if (!isAllowedKey && !isNumber) {
      event.preventDefault();
    }
  }

  startEdit(cinemaCD: string): void {
    this.isEditing[cinemaCD] = true;
  }

  saveEdit(cinemaCD: string, edit1: string, edit2: string): void {
    this.editedValues[cinemaCD + '_' + edit2] =
      100 - this.editedValues[cinemaCD + '_' + edit1];

    this.movieincomeCategoryList = this.movieincomeCategoryList.map((movie) => {
      if (movie.CinemaCD === cinemaCD) {
        const totalIncome = parseInt(movie.TotalIncome.replace(/,/g, ''));
        const updatedMovieIncome =
          this.editedValues[cinemaCD + '_' + 'movie'] * (totalIncome / 100);
        const updatedCinemaIncome =
          this.editedValues[cinemaCD + '_' + 'cinema'] * (totalIncome / 100);

        return {
          ...movie,
          MoviePercent: this.editedValues[cinemaCD + '_' + 'movie'],
          MovieAmount: updatedMovieIncome.toLocaleString(),
          CinemaPercent: this.editedValues[cinemaCD + '_' + 'cinema'],
          CinemaAmount: updatedCinemaIncome.toLocaleString(),
        };
      }
      return movie;
    });
  }
}
