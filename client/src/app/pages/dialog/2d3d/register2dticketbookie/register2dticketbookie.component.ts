import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { TicketService } from '../../../../services/ticket-service';
import { GeneralService } from '../../../../services/general-service';
import { DialogService } from '../../../../services/dialog-service';

@Component({
  selector: 'app-register2dticketbookie',
  imports: [CommonModule, MatDialogModule, FormsModule, MatIcon],
  templateUrl: './register2dticketbookie.component.html',
  styleUrl: './register2dticketbookie.component.scss',
})
export class Register2dticketbookieComponent {
  private ticketservice = inject(TicketService);
  generalservice = inject(GeneralService);
  dialogservice = inject(DialogService);
  private data = inject(MAT_DIALOG_DATA);

  ticketList: any[] = this.data.TicketList;
  moviecd: string = this.data.MovieCD;
  moviename: string = this.data.MovieName;
  activeflg: boolean = this.data.ActiveFlg;

  isSubmitting: boolean = false;

  constructor(
    private dialogRef: MatDialogRef<Register2dticketbookieComponent>,
    private dialog: MatDialog
  ) {}

  closeDialog(): void {
    this.dialogRef.close();
  }

  save(){

  }
}
