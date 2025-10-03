import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { MovieService } from '../../../services/movie-service';
import { DialogService } from '../../../services/dialog-service';
import { Title } from '@angular/platform-browser';
import flatpickr from 'flatpickr';

declare const bootstrap: any;

@Component({
  selector: 'app-movie-showlist',
  imports: [CommonModule, FormsModule],
  templateUrl: './movie-showlist.component.html',
  styleUrl: './movie-showlist.component.scss',
})
export class MovieShowlistComponent {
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

  selectedMovie: string = '';
  selectedWeek: string = '1';
  selectedWeekName: string = '';
  selectedFromDate: string = '';
  selectedToDate: string = '';
  formattedFromDate: string = '';
  formattedToDate: string = '';

  selectAll: boolean = false;
  categorySelectStatus: { [key: number]: boolean } = {};

  movieList: any[] = [];
  showplanList: any[] = [];

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.titleservice.setTitle('ဝင်ငွေစာရင်း');
    this.getMovie();
  }

  getMovie() {
    const _model = {
      ShowYear: new Date().getFullYear(),
    };

    this.movieservice.get(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.movieList = response.data;
          if (this.movieList.length > 0) {
            this.selectedMovie = this.movieList[0].movieCD;
          }
          this.loadMovieShowPlanDetail();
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

  onMovieChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.selectedMovie = selectElement.value;
    this.loadMovieShowPlanDetail();
  }

  onWeekChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.selectedWeek = selectElement.value;
    this.selectedWeekName =
      selectElement.options[selectElement.selectedIndex].text;
    this.loadMovieShowPlanDetail();
  }

  saveShowPlan(): void {
    const user = JSON.parse(localStorage.getItem('cims-user') || '{}');

    if (!this.saveShowPlanValidation()) {
      return;
    }

    const selectedCinemaCDs = this.showplanList
      .filter((showplan) => showplan.IsShow) // Filter out checked showplans
      .map((showplan) => ({ CinemaCD: showplan.CinemaCD })); // Map to an array of objects with CinemaCD

    const _model = {
      WeekNo: this.selectedWeek,
      MovieCD: this.selectedMovie,
      FromDate: this.selectedFromDate,
      ToDate: this.selectedToDate,
      CinemaJson: JSON.stringify(selectedCinemaCDs),
      LoginID: user.loginID,
    };

    this.movieservice.movieshowplanprocess(_model).subscribe({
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

  saveShowPlanValidation() {
    // Check if FromDate and ToDate are provided
    if (!this.selectedFromDate || !this.selectedToDate) {
      const htmlContent = `
        <p>နေ့စွဲ (မှ) နှင့် နေ့စွဲ (သို့) ဖြည့်ရန် လိုအပ်ပါသည်</p>
      `;
      this.dialogservice.showMessage('Error', htmlContent);
      return false;
    }

    // Check if FromDate is not later than ToDate
    if (new Date(this.selectedFromDate) > new Date(this.selectedToDate)) {
      const htmlContent = `
        <p>နေ့စွဲ (သို့) သည် နေ့စွဲ (မှ) ထက် ပိုသောနေ့ ဖြစ်ရန်လို အပ်ပါသည်</p>
      `;
      this.dialogservice.showMessage('Error', htmlContent);
      return false;
    }

    // Check if at least one checkbox is selected (IsShow is true)
    const isAnyCheckboxSelected = this.showplanList.some(
      (showplan) => showplan.IsShow
    );

    if (!isAnyCheckboxSelected) {
      const htmlContent = `
        <p>အနည်းဆုံး ရုံ၁ခု အားရွေးရန် လိုအပ်ပါသည်</p>
      `;
      this.dialogservice.showMessage('Error', htmlContent);
      return false;
    }

    // All validations passed
    return true;
  }

  loadMovieShowPlanDetail() {
    const _model = {
      WeekNo: this.selectedWeek,
      MovieCD: this.selectedMovie,
    };
    this.movieservice.getmovieshowplandetail(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.showplanList = response.data;
          const selectedShowplan = this.showplanList.find(
            (showplan) => showplan.IsShow === true
          );

          if (selectedShowplan) {
            this.selectedFromDate = selectedShowplan.FFromDate;
            this.selectedToDate = selectedShowplan.FToDate;
          } else {
            this.selectedFromDate = '';
            this.selectedToDate = '';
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

  getTotalCount(categoryCD?: string): number {
    if (!categoryCD) {
      return this.showplanList.length;
    }

    return this.showplanList.filter(
      (m) => m.CategoryCD === categoryCD && m.IsShow === true
    ).length;
  }

  getTotalSelectedCount(): number {
    return this.showplanList.filter((m) => m.IsShow === true).length;
  }

  checkChange(showplan: any) {}

  checkAll() {
    this.showplanList.forEach((showplan) => {
      showplan.IsShow = this.selectAll;
    });
  }

  toggleCategorySelection(categoryCD: number) {
    const isChecked = this.categorySelectStatus[categoryCD];
    this.showplanList.forEach((showplan) => {
      if (showplan.CategoryCD === categoryCD) {
        showplan.IsShow = isChecked;
      }
    });
  }
}
