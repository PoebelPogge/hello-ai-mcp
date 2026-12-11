import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatCardModule],
  template: `
    <mat-card class="login-card">
      <mat-card-header>
        <mat-card-title>Anmelden</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>E-Mail</mat-label>
            <input matInput type="email" formControlName="email" required />
            @if (loginForm.get('email')?.invalid && loginForm.get('email')?.touched) {
              <mat-error>Gültige E-Mail eingeben</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Passwort</mat-label>
            <input matInput type="password" formControlName="password" required />
            @if (loginForm.get('password')?.invalid && loginForm.get('password')?.touched) {
              <mat-error>Passwort erforderlich</mat-error>
            }
          </mat-form-field>

          @if (errorMessage) {
            <div class="error">{{ errorMessage }}</div>
          }

          <button mat-flat-button color="primary" type="submit" class="full-width" [disabled]="loginForm.invalid || isLoading">
            {{ isLoading ? 'Anmelden...' : 'Anmelden' }}
          </button>
        </form>
      </mat-card-content>
      <mat-card-actions>
        <p>Noch kein Konto? <a (click)="goToRegister()">Jetzt registrieren</a></p>
      </mat-card-actions>
    </mat-card>
  `,
  styles: [`
    .login-card {
      max-width: 400px;
      margin: 2rem auto;
      padding: 1rem;
    }
    .full-width { width: 100%; }
    .error { color: #ef5350; margin-bottom: 1rem; font-size: 0.875rem; word-break: break-word; }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  async onSubmit() {
    if (this.loginForm.invalid) return;
    this.isLoading = true;
    this.errorMessage = '';

    try {
      await firstValueFrom(this.authService.login(this.loginForm.value));
      this.router.navigate(['/tree']);
    } catch (err: any) {
      console.error('Login fehlgeschlagen:', err);
      if (err?.status === 401) {
        this.errorMessage = 'Ungültige Zugangsdaten (E-Mail oder Passwort falsch).';
      } else if (err?.error?.message) {
        this.errorMessage = Array.isArray(err.error.message)
          ? err.error.message.join(', ')
          : err.error.message;
      } else if (err?.status === 0) {
        this.errorMessage = 'Backend nicht erreichbar (Verbindungsfehler).';
      } else {
        this.errorMessage = `Fehler (${err?.status || 'unbekannt'}): ${err?.message || 'Anmeldung fehlgeschlagen'}`;
      }
    } finally {
      this.isLoading = false;
    }
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }
}
