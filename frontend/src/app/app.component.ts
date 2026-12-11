import { Component, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import { TreeApiService } from './services/tree-api.service';
import { User } from './models/auth.model';
import { BackendStatus } from './models/tree.model';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, MatButtonModule, MatIconModule, RouterLink, RouterOutlet],
  template: `
    <div class="layout">
      <mat-toolbar class="header">
        <mat-icon class="logo-icon">park</mat-icon>
        <span class="logo-text">BigOldTree</span>

        <span class="spacer"></span>

        @if (currentUser()) {
          <span class="user-info">Hallo, {{ currentUser()?.name }}</span>
          <button mat-button color="accent" (click)="logout()">
            <mat-icon>logout</mat-icon> Abmelden
          </button>
        } @else {
          <button mat-button color="primary" [routerLink]="'/login'">
            <mat-icon>login</mat-icon> Anmelden
          </button>
          <button mat-button color="primary" [routerLink]="'/register'">
            Registrieren
          </button>
        }

        <a mat-icon-button href="https://github.com/PoebelPogge/hello-ai-mcp" target="_blank" aria-label="GitHub">
          <mat-icon>code</mat-icon>
        </a>
      </mat-toolbar>

      <main class="main-content">
        <router-outlet></router-outlet>
      </main>

      <footer class="footer">
        <span class="version-tag">Frontend v{{ version }}</span>
        <span class="version-sep">•</span>
        <span class="version-tag">
          Backend {{ backendStatus().online ? ('v' + (backendStatus().version || '0.2.1')) : '(offline)' }}
        </span>
      </footer>
    </div>
  `,
  styles: [`
    .layout {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background: radial-gradient(circle at 50% 30%, #15221c 0%, #0a0f0d 100%);
      color: #e2e8f0;
    }

    .header {
      background: rgba(15, 23, 19, 0.85);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid rgba(82, 183, 136, 0.2);
      color: #e2e8f0;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .logo-icon { color: #52b788; margin-right: 8px; }

    .logo-text {
      font-weight: 600;
      letter-spacing: 0.5px;
      background: linear-gradient(90deg, #74c69d, #d8f3dc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-right: 1.5rem;
    }

    .spacer { flex: 1 1 auto; }

    .user-info {
      font-size: 0.875rem;
      color: #74c69d;
      margin-right: 1rem;
      white-space: nowrap;
    }

    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      width: 100%;
    }

    .footer {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 10px;
      padding: 0.6rem 1rem;
      font-size: 0.75rem;
      color: #64748b;
      border-top: 1px solid rgba(82, 183, 136, 0.12);
      background: rgba(10, 15, 13, 0.7);
      backdrop-filter: blur(8px);
    }

    .version-tag { letter-spacing: 0.3px; }
    .version-sep { opacity: 0.4; }
  `]
})
export class AppComponent implements OnInit {
  private authService = inject(AuthService);
  private treeApi = inject(TreeApiService);
  private router = inject(Router);

  currentUser = toSignal(this.authService.currentUser$, { initialValue: null as User | null });
  backendStatus = signal<BackendStatus>({ online: false, message: 'Initialisiere...' });
  version = environment.version;

  ngOnInit(): void {
    this.treeApi.checkHealth().subscribe((status) => {
      this.backendStatus.set(status);
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
