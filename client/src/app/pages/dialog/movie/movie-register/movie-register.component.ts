import { Component, inject } from '@angular/core';
import { MovieService } from '../../../../services/movie-service';
import { GeneralService } from '../../../../services/general-service';
import { DialogService } from '../../../../services/dialog-service';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-movie-register',
  imports: [CommonModule, MatDialogModule, FormsModule, MatIcon],
  templateUrl: './movie-register.component.html',
  styleUrl: './movie-register.component.scss',
})
export class MovieRegisterComponent {
  private movieservice = inject(MovieService);
  generalservice = inject(GeneralService);
  dialogservice = inject(DialogService);
  private data = inject(MAT_DIALOG_DATA);

  mode: string = this.data.Mode;
  moviecd: string = this.data.MovieCD;
  moviename: string = this.data.MovieName;
  activeflg: boolean = this.data.ActiveFlg;

  isSubmitting: boolean = false;

  titletext =
    this.mode === 'New' ? 'ရုပ်ရှင်ကား အသစ်ထည့်ရန်' : 'ရုပ်ရှင်ကား ပြင်ရန်';

  constructor(
    private dialogRef: MatDialogRef<MovieRegisterComponent>,
    private dialog: MatDialog
  ) {}

  closeDialog(): void {
    this.dialogRef.close();
  }

  save() {
    const user = JSON.parse(localStorage.getItem('cims-user') || '{}');

    const _model = {
      Mode: this.mode,
      MovieCD: this.moviecd,
      MovieName: this.moviename,
      ActiveFlg: this.activeflg,
      LoginID: user.loginID,
    };

    this.movieservice.movieprocess(_model).subscribe({
      next: (response) => {
        if (response.status) {
          debugger;
          const htmlContent = `
                <p>${response.data[0].MessageText}</p>`;

          this.dialogservice.showMessage('Success', htmlContent);
          this.dialogRef.close(true);
        }
      },
      error: (error) => {
        const htmlContent = `
        <p>${error.message || 'An unknown error occurred.'}</p>
        `;

        this.dialogRef.close(true);
      },
    });
  }
}
