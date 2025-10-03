import { Component, inject } from '@angular/core';
import { Validator } from '../../../utilities/validator';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogService } from '../../../services/dialog-service';
import { UserService } from '../../../services/user-service';
import { Title } from '@angular/platform-browser';
import { v4 as uuidv4 } from 'uuid';

@Component({
  selector: 'app-login',
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  dialogservice = inject(DialogService);
  userservice = inject(UserService);
  router = inject(Router);
  title = inject(Title);

  userid: string = '';
  password: string = '';

  isSubmitting: boolean = false;

  ngOnInit() {
    this.title.setTitle('Login');
  }

  loginAction() {
    if (!this.loginErrorCheck()) {
      return;
    }

    const deviceIdKey = 'device-id';
    let deviceId = (localStorage.getItem(deviceIdKey) as string) ?? uuidv4();

    localStorage.setItem(deviceIdKey, deviceId);

    const _model = {
      LoginID: this.userid,
      Password: this.password,
      DeviceID: deviceId,
    };

    this.userservice.login(_model).subscribe({
      next: (response) => {
        if (response.status) {
          this.isSubmitting = false;
          this.router.navigate(['/movie/incomeentry']);
        } else {
          const htmlContent = `
          <p>
            User ID သို့ Password မှားယွင်း နေပါသည်။
          </p>
        `;

          this.dialogservice.showMessage('Error', htmlContent);
          this.isSubmitting = false;
        }
      },
      error: (error) => {
        const htmlContent = `
          <p>
            User ID သို့ Password မှားယွင်း နေပါသည်။
          </p>
        `;

        this.dialogservice.showMessage('Error', htmlContent);
        this.isSubmitting = false;
      },
    });
  }

  loginErrorCheck() {
    if (Validator.isEmpty(this.userid)) {
      const htmlContent = `
          <p>
            User ID ဖြည့်ရန် လိုအပ်ပါသည်။
          </p>
        `;

      this.dialogservice.showMessage('Error', htmlContent);
      return false;
    }

    if (Validator.isEmpty(this.password)) {
      const htmlContent = `
          <p>
            Password ဖြည့်ရန် လိုအပ်ပါသည်။
          </p>
        `;

      this.dialogservice.showMessage('Error', htmlContent);
      return false;
    }

    return true;
  }
}
