import { ChangeDetectorRef, Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Loginservice } from '../services/loginservice';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  captchaText: string = '';
  loginForm!: FormGroup;
  loginError: string = '';
  constructor(private fb: FormBuilder, private logservice: Loginservice, private router: Router, private cdr: ChangeDetectorRef) {
    this.loginForm = this.fb.group({
      UserName: ['', Validators.required],
      Password: ['', Validators.required],
      Captcha: ['', Validators.required]
    });
  }
  ngOnInit() {
    this.captchaText = this.generateCaptcha();


  }


  refreshCaptcha() {
    this.captchaText = this.generateCaptcha();
  }

  generateCaptcha(length: number = 6): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let captcha = '';

    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * chars.length);
      captcha += chars[randomIndex];
    }

    return captcha;
  }
  login() {

    this.loginError = '';
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const formData = this.loginForm.value;

    console.log('Form Data:', formData);

    if (formData.Captcha === this.captchaText) {
      const loginData = {
        username: formData.UserName,
        password: formData.Password
      };

      this.logservice.login(loginData).subscribe({
        next: (res) => {
          console.log(loginData)
          console.log('Login successful:', res);
          localStorage.setItem('token', res.token);
          localStorage.setItem('registrationId', res.registrationId);
          localStorage.setItem('role', res.role);
          localStorage.setItem('username', res.name);
          switch (res.role) {
            case 'Customer':
              this.router.navigate(['/customer']);
              break;

            case 'Seller':
              this.router.navigate(['/seller']);
              break;

            default:
              this.router.navigate(['/login']);
              break;
          }


          this.loginForm.reset();
        },
        error: (error) => {
          console.log('🔥 LOGIN COMPONENT ERROR');
          console.log('Status:', error.status);

          if (error.status === 401) {
            this.loginError = 'Invalid username or password.';
            console.log('loginError:', this.loginError);
            this.cdr.detectChanges();
          }
        }
      });

    }
    else {
      alert('Invalid CAPTCHA');
    }
  }

}
