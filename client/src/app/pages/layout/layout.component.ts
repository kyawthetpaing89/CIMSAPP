import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, RouterOutlet } from '@angular/router';
import { UserService } from '../../services/user-service';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterModule, CommonModule, FormsModule],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
})
export class LayoutComponent {
  userservice = inject(UserService);

  userName: string = '';

  ngOnInit() {
    this.userservice.getAccessToken().subscribe((token) => {
      if (token) {
        const userString = localStorage.getItem('cims-user');
        if (userString) {
          const user = JSON.parse(userString);
          this.userName = user.userName || '';
        }
      }
    });
  }

  onLogout() {
    this.userservice.logout();
  }
}
