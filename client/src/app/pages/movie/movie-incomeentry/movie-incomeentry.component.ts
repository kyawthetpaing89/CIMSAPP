import { Component, inject } from '@angular/core';
import { MovieService } from '../../../services/movie-service';
import { DialogService } from '../../../services/dialog-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-movie-incomeentry',
  imports: [CommonModule, FormsModule],
  templateUrl: './movie-incomeentry.component.html',
  styleUrl: './movie-incomeentry.component.scss',
})
export class MovieIncomeentryComponent {
  movieservice = inject(MovieService);
  dialogservice = inject(DialogService);
  titleservice = inject(Title);

  movieList: any[] = [];
  movieshowPlanList: any[] = [];
  movieshowPlanDateList: any[] = [];
  movieincomeShowPlanList: any[] = [];

  selectedMovie: string = '';
  selectedWeek: string = '';
  selectedWeekName: string = '';
  selectedDate: string = '';

  //table edit
  isEditing: { [key: string]: boolean } = {}; // Track edit state
  editedValues: { [key: string]: string } = {}; // Track Amount input values
  cancelshowValues: { [key: string]: boolean } = {}; //Trank CancelShow checkbox values
  maxshowValues: { [key: string]: boolean } = {}; // Track MaxShow checkbox values

  ngOnInit(): void {
    this.titleservice.setTitle('ဝင်ငွေစာရင်း');
    this.getMovie();
  }

  onMovieChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.selectedMovie = selectElement.value;
    this.getShowPlan();
  }

  onWeekChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.selectedWeek = selectElement.value;
    this.selectedWeekName =
      selectElement.options[selectElement.selectedIndex].text;
    this.bindShowDate();
  }

  getMovie() {
    const _model = {
      ShowYear: new Date().getFullYear(),
    };

    this.movieservice.get(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.movieList = response.data;
          this.selectedMovie = this.movieList[0].movieCD;

          this.getShowPlan();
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
      (movie) => movie.WeekNo === this.selectedWeek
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

  formatDate(inputDate?: Date | string): string {
    const date = inputDate ? new Date(inputDate) : new Date();

    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' }); // e.g., Jul
    const year = date.getFullYear();

    return `${day} ${month} ${year}`;
  }

  // formatDate(date: Date): string {
  //   const options: { day: '2-digit'; month: 'short'; year: 'numeric' } = {
  //     day: '2-digit',
  //     month: 'short',
  //     year: 'numeric',
  //   };
  //   return date.toLocaleDateString('en-GB', options);
  // }

  getincomeshowplan() {
    const _model = {
      MovieCD: this.selectedMovie,
      ShowDate: this.selectedDate,
      WeekNo: this.selectedWeek,
    };

    this.movieservice.getincomeshowplan(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.movieincomeShowPlanList = response.data;

          const cancelKeys = [
            'CancelShow1',
            'CancelShow2',
            'CancelShow3',
            'CancelShow4',
            'CancelExtraShow1',
            'CancelExtraShow2',
          ];

          const maxAmountKeys = [
            'MaxAmountShow1',
            'MaxAmountShow2',
            'MaxAmountShow3',
            'MaxAmountShow4',
            'MaxAmountExtraShow1',
            'MaxAmountExtraShow2',
          ];

          const amountKeys = [
            'Show1',
            'Show2',
            'Show3',
            'Show4',
            'ExtraShow1',
            'ExtraShow2',
          ];

          this.movieincomeShowPlanList.forEach((item) => {
            cancelKeys.forEach((key) => {
              const showType = key.replace('Cancel', '').toLowerCase(); // Extract show number part
              const formattedKey = `${item.CinemaCD}-${showType}`; // Format key as CinemaCD-cancelshow1, cancelshow2, etc.

              this.cancelshowValues[formattedKey] = Boolean(item[key]);
            });

            maxAmountKeys.forEach((key) => {
              const showType = key.replace('MaxAmount', '').toLowerCase(); // Extract show number part
              const formattedKey = `${item.CinemaCD}-max${showType}`; // Format key as CinemaCD-maxshow1, maxshow2, etc.
              this.maxshowValues[formattedKey] = Boolean(item[key]);
            });

            amountKeys.forEach((key) => {
              const formattedKey = `${
                item.CinemaCD
              }-${key.toLocaleLowerCase()}`;
              this.editedValues[formattedKey] = item[key] || '';
            });
          });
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

  onShowDateChange() {
    this.getincomeshowplan();
  }

  startEdit(cinemaCD: string): void {
    this.isEditing[cinemaCD] = true;
  }

  saveEdit(cinemaCD: string, showNo: string, key: string): void {
    const user = JSON.parse(localStorage.getItem('cims-user') || '{}');

    const _model = {
      MovieCD: this.selectedMovie,
      ShowDate: this.selectedDate,
      CinemaCD: cinemaCD,
      ShowNo: showNo,
      Amount: this.editedValues[key],
      WeekNo: this.selectedWeek,
      CancelShow: this.cancelshowValues[key] ?? false,
      MaxAmount: this.maxshowValues[key] ?? false,
      LoginID: user.loginID,
    };

    this.movieservice.incomeprocess(_model).subscribe({
      next: (response) => {
        if (response.status) {
          const htmlContent = `
          <p>${response.message}</p>`;

          this.dialogservice.showMessage('Success', htmlContent);

          this.getincomeshowplan();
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

  onCancelShowChange(cinemaCD: string): void {
    if (this.cancelshowValues[cinemaCD]) {
      this.editedValues[cinemaCD] = '';
    }
  }

  formatNumber(value: string | number, key: string): void {
    let formattedValue = String(value).replace(/,/g, ''); // Remove commas
    if (!isNaN(Number(formattedValue))) {
      this.editedValues[key] = Number(formattedValue).toLocaleString(); // Format with commas
    }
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

  // Utility function to strip the time part from a date
  stripTime(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  getTotalCount(categoryCD?: string): number {
    if (!categoryCD) {
      return this.movieincomeShowPlanList.length;
    }

    return this.movieincomeShowPlanList.filter(
      (m) => m.CategoryCD === categoryCD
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
        0
      ); // Convert strings to numbers

    return total.toLocaleString(); // Format result with thousand separator
  }

  getDailyTotal(categoryCD: string, day: string): string {
    const dayKey =
      `Day${day}Total` as keyof (typeof this.movieincomeShowPlanList)[0];

    const total = this.movieincomeShowPlanList
      .filter((m) => m?.CategoryCD === categoryCD && m?.[dayKey] != null)
      .reduce((sum, m) => {
        const value = m[dayKey];
        const num =
          typeof value === 'string'
            ? parseFloat(value.replace(/,/g, ''))
            : (value as number) || 0;
        return sum + num;
      }, 0);

    return total.toLocaleString();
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
        0
      );

    return total.toLocaleString(); // Return with thousand separators
  }
}
