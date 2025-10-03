import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogModule,
} from '@angular/material/dialog';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  templateUrl: './alert.component.html',
  styleUrl: './alert.component.scss',
})
export class AlertComponent {
  sanitizedHtml: SafeHtml;

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: { title: string; htmlContent: string },
    private dialogRef: MatDialogRef<AlertComponent>,
    private sanitizer: DomSanitizer
  ) {
    // Sanitize the HTML content to ensure it's safe to bind
    this.sanitizedHtml = this.sanitizer.bypassSecurityTrustHtml(
      data.htmlContent
    );
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
