import { CommonModule } from '@angular/common';
import { Component, Inject, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { TicketService } from '../../../../services/ticket-service';
import { GeneralService } from '../../../../services/general-service';
import { DialogService } from '../../../../services/dialog-service';

@Component({
  selector: 'app-register2dticketbookie-dialog',
  imports: [CommonModule, MatDialogModule, FormsModule, MatIcon],
  templateUrl: './register2dticketbookie-dialog.component.html',
  styleUrl: './register2dticketbookie-dialog.component.scss',
})
export class Register2dticketbookieDialogComponent {
  private ticketservice = inject(TicketService);
  generalservice = inject(GeneralService);
  dialogservice = inject(DialogService);

  ticketList: any;

  isSubmitting: boolean = false;

  constructor(
    public dialogRef: MatDialogRef<Register2dticketbookieDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.ticketList = data.ticketList; // 👈 receive the passed group data
  }

  closeDialog(): void {
    this.dialogRef.close();
  }

  save() {
    if (!this.errorcheck()) {
      const htmlContent = `
        <p>Amount မကိုက်ပါ။</p>
        `;

      this.dialogservice.showMessage('Error', htmlContent);
    }
  }

  errorcheck(): boolean {
    debugger;
    let isValid = true;

    for (const d of this.ticketList.details) {
      const ha = Number(d.haAmount) || 0;
      const steel = Number(d.steelAmount) || 0;
      const sandar = Number(d.sandarAmount) || 0;
      const total = ha + steel + sandar;

      // Mark the row as error if total mismatch
      d.hasError = total !== Number(d.TotalAmount);

      if (d.hasError) {
        isValid = false;
      }
    }

    return isValid;
  }
}
