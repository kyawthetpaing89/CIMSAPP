import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { UserService } from './services/user-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  constructor(private userService: UserService, private router: Router) {}
  ngOnInit(): void {
    const accessToken = localStorage.getItem('cims-accessToken');
    const user = JSON.parse(localStorage.getItem('cims-user') || '{}');

    if (accessToken && user) {
      this.userService['accessToken'] = accessToken;
      this.userService['accessTokenSubject'].next(accessToken);
    }
  }

  title = 'client';
}
