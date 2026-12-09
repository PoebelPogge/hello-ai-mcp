import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    MatToolbarModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule
  ],
  template: `
    <mat-toolbar color="primary">
      <mat-icon>terminal</mat-icon>
      <span style="margin-left: 8px;">Angular Material Starter</span>
      <span class="spacer"></span>
      <a mat-icon-button href="https://github.com/PoebelPogge/hello-ai-mcp" target="_blank" aria-label="GitHub Repository">
        <mat-icon>code</mat-icon>
      </a>
    </mat-toolbar>

    <main class="content">
      <mat-card class="hello-card" appearance="outlined">
        <mat-card-header>
          <div mat-card-avatar class="avatar">
            <mat-icon>waving_hand</mat-icon>
          </div>
          <mat-card-title>Hello World</mat-card-title>
          <mat-card-subtitle>Angular 19 &amp; Angular Material</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <p>
            Dieses Frontend nutzt standalone Komponenten, Angular Material und wird vollautomatisiert per GitHub Actions auf GitHub Pages bereitgestellt.
          </p>
          <mat-chip-set aria-label="Tags">
            <mat-chip>Angular 19</mat-chip>
            <mat-chip>Material Design</mat-chip>
            <mat-chip>GitHub Pages</mat-chip>
          </mat-chip-set>
        </mat-card-content>

        <mat-card-actions align="end">
          <button mat-button color="primary" (click)="counter = counter + 1">
            <mat-icon>thumb_up</mat-icon> Likes ({{ counter }})
          </button>
          <a mat-flat-button color="accent" href="https://material.angular.io" target="_blank">
            Material Docs
          </a>
        </mat-card-actions>
      </mat-card>
    </main>
  `,
  styles: [`
    .spacer {
      flex: 1 1 auto;
    }
    .content {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 64px);
      padding: 1.5rem;
      box-sizing: border-box;
      background: #f5f5f7;
    }
    .hello-card {
      max-width: 520px;
      width: 100%;
      border-radius: 16px;
      padding: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }
    .avatar {
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #3f51b5;
      color: white;
      border-radius: 50%;
    }
    mat-card-content p {
      margin: 16px 0;
      line-height: 1.6;
      color: #444;
    }
    mat-card-actions {
      padding: 8px 16px 16px;
      gap: 8px;
    }
  `]
})
export class AppComponent {
  counter = 0;
}
