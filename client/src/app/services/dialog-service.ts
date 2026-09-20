import { MatDialog } from '@angular/material/dialog';
import { AlertComponent } from '../pages/dialog/alert/alert.component';
import { inject, Injectable } from '@angular/core';
import { ConfirmComponent } from '../pages/dialog/confirm/confirm.component';

@Injectable({
  providedIn: 'root', // Ensures this service is available globally
})
export class DialogService {
  private dialog = inject(MatDialog);

  showMessage(title: string, message: string) {
    const htmlContent = `
        <p>
          ${message}
        </p>
      `;

    const dialogRef = this.dialog.open(AlertComponent, {
      data: { title: title, htmlContent },
    });

    return dialogRef.afterClosed();
  }

  showError(statusCode: number) {
    let defaultMessage = 'Something went wrong. Please try again.';

    switch (statusCode) {
      case 400:
        defaultMessage = 'Invalid request. Please check your input.';
        break;
      case 405:
        defaultMessage = 'Method not allowed. Contact support.';
        break;
      case 500:
        defaultMessage = 'Server error. Please try again later.';
        break;
    }

    const htmlContent = `
        <p>
          ${defaultMessage}
        </p>
      `;

    this.dialog.open(AlertComponent, {
      data: { title: 'Error', htmlContent },
    });
  }

  showConfirm(
    title: string,
    message: string,
    confirmText: string = 'Yes',
    cancelText: string = 'No'
  ) {
    const dialogRef = this.dialog.open(ConfirmComponent, {
      data: { title, message, confirmText, cancelText },
      width: '400px',
      disableClose: true,
    });
    return dialogRef.afterClosed(); // returns Observable<boolean>
  }
}
