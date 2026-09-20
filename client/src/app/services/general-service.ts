import { ElementRef, inject, Injectable, Renderer2 } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';

@Injectable({
  providedIn: 'root',
})
export class GeneralService {
  constructor(
    private location: Location,
    private router: Router,
    private titleService: Title
  ) {}

  setPageTitle(title: string): void {
    this.titleService.setTitle(title);
  }

  isNumber(value: string): boolean {
    return !isNaN(Number(value)); // returns true if value is a number
  }

  formatWithThousandSeparator(value: string): string {
    return value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  allowNumbersOnly(event: KeyboardEvent): void {
    const allowedKeys = [
      'Backspace',
      'Tab',
      'ArrowLeft',
      'ArrowRight',
      'Delete',
    ];

    if (allowedKeys.includes(event.key) || /^[0-9]$/.test(event.key)) {
      return; // Allow valid input
    }

    event.preventDefault(); // Block all others
  }

  getFormattedDate(inputDate?: Date | string): string {
    const date = inputDate ? new Date(inputDate) : new Date();

    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' }); // e.g., Jul
    const year = date.getFullYear();

    return `${day} ${month} ${year}`;
  }

  getFormattedDateTime(inputDate?: Date | string): string {
    const date = inputDate ? new Date(inputDate) : new Date();

    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' }); // e.g., Jul
    const year = date.getFullYear();

    const hours = String(date.getHours()).padStart(2, '0'); // 24-hour
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${day} ${month} ${year} ${hours}:${minutes}`;
  }
}
