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
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatCardModule],
  template: `
    <mat-card class="login-card">
      <mat-card-header>
        <mat-card-title>Registrieren</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Name</mat-label>
            <input matInput type="text" formControlName="name" required />
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>E-Mail</mat-label>
            <input matInput type="email" formControlName="email" required />
            @if (registerForm.get('email')?.invalid && registerForm.get('email')?.touched) {
              <mat-error>Gültige E-Mail eingeben</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Passwort</mat-label>
            <input matInput type="password" formControlName="password" required />
            @if (registerForm.get('password')?.invalid && registerForm.get('password')?.touched) {
              <mat-error>Mindestens 6 Zeichen</mat-error>
            }
          </mat-form-field>

          @if (errorMessage) {
            <div class="error">{{ errorMessage }}</div>
          }

          <button mat-flat-button color="primary" type="submit" class="full-width" [disabled]="registerForm.invalid || isLoading">
            {{ isLoading ? 'Registrieren...' : 'Registrieren' }}
          </button>
        </form>
      </mat-card-content>
      <mat-card-actions>
        <p>Bereits registriert? <a (click)="goToLogin()">Jetzt anmelden</a></p>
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
export class RegisterComponent {
  registerForm: FormGroup;
  errorMessage = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
  ) {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  async onSubmit() {
    if (this.registerForm.invalid) return;
    this.isLoading = true;
    this.errorMessage = '';

    try {
      await firstValueFrom(this.authService.register(this.registerForm.value));
      this.router.navigate(['/login']);
    } catch (err: any) {
      console.error('Registrierung fehlgeschlagen:', err);
      if (err?.status === 409) {
        this.errorMessage = 'E-Mail existiert bereits.';
      } else if (err?.error?.message) {
        this.errorMessage = Array.isArray(err.error.message)
          ? err.error.message.join(', ')
          : err.error.message;
      } else if (err?.status === 0) {
        this.errorMessage = 'Backend nicht erreichbar (Verbindungsfehler).';
      } else {
        this.errorMessage = `Fehler (${err?.status || 'unbekannt'}): ${err?.message || 'Registrierung fehlgeschlagen'}`;
      }
    } finally {
      this.isLoading = false;
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
