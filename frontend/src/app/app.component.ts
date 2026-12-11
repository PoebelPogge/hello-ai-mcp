import { Component, OnInit, AfterViewInit, ElementRef, ViewChild, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import gsap from 'gsap';
import { environment } from '../environments/environment';
import { TreeApiService } from './services/tree-api.service';
import { BranchData, BackendStatus } from './models/tree.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule
  ],
  template: `
    <div class="layout">
      <mat-toolbar class="header">
        <mat-icon class="logo-icon">park</mat-icon>
        <span class="logo-text">BigOldTree</span>

        <!-- Backend Status Badge -->
        <div class="backend-badge" [class.online]="backendStatus().online">
          <span class="status-dot"></span>
          <span class="status-text">
            {{ backendStatus().online ? 'NestJS verbunden' : 'NestJS Offline (Demo)' }}
          </span>
        </div>

        <span class="spacer"></span>
        @if (selectedBranch()) {
          <button mat-button color="accent" (click)="clearSelection()">
            <mat-icon>forest</mat-icon> Alle Äste
          </button>
        }
        <a mat-icon-button href="https://github.com/PoebelPogge/hello-ai-mcp" target="_blank" aria-label="GitHub">
          <mat-icon>code</mat-icon>
        </a>
      </mat-toolbar>

      <main class="main-content" [class.has-selection]="selectedBranch() !== null">
        <!-- SVG Tree Container -->
        <section class="tree-section" #treeContainer>
          <div class="tree-hint">
            <mat-icon>touch_app</mat-icon> Wähle einen der drei Äste aus
          </div>

          <svg viewBox="0 0 900 750" class="tree-svg" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="trunkGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stop-color="#2c1d11" />
                <stop offset="40%" stop-color="#4a3321" />
                <stop offset="100%" stop-color="#6b4c31" />
              </linearGradient>

              <linearGradient id="canopyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#2d6a4f" />
                <stop offset="50%" stop-color="#1b4332" />
                <stop offset="100%" stop-color="#081c15" />
              </linearGradient>

              <filter id="branchGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            <!-- Hintergrund-Krone (Silhouette) -->
            <g class="canopy-bg" opacity="0.6">
              <circle cx="450" cy="270" r="230" fill="url(#canopyGrad)" />
              <circle cx="310" cy="300" r="160" fill="url(#canopyGrad)" />
              <circle cx="590" cy="300" r="160" fill="url(#canopyGrad)" />
              <circle cx="450" cy="180" r="150" fill="url(#canopyGrad)" />
            </g>

            <!-- Boden / Wurzeln -->
            <g class="roots">
              <ellipse cx="450" cy="720" rx="380" ry="25" fill="#1b2820" opacity="0.8" />
              <!-- Wurzelstränge -->
              <path d="M430,680 Q380,720 280,735 Q220,740 180,745" stroke="#3d2817" stroke-width="20" stroke-linecap="round" fill="none" />
              <path d="M470,680 Q520,720 620,735 Q680,740 720,745" stroke="#3d2817" stroke-width="20" stroke-linecap="round" fill="none" />
              <path d="M450,685 Q450,725 450,745" stroke="#4a3321" stroke-width="26" stroke-linecap="round" fill="none" />
            </g>

            <!-- Hauptstamm -->
            <path class="trunk"
                  d="M380,700 C390,620 410,480 430,420 C420,380 410,340 430,300 C450,300 460,330 470,380 C480,440 500,620 520,700 Z"
                  fill="url(#trunkGrad)" />

            <!-- Rindendetails -->
            <path d="M440,650 Q435,500 445,410" stroke="#2c1d11" stroke-width="4" fill="none" opacity="0.6" />
            <path d="M460,670 Q465,520 455,430" stroke="#2c1d11" stroke-width="4" fill="none" opacity="0.6" />

            <!-- AST 1: Links (Westast) -->
            <g class="branch-group"
               [class.active]="selectedBranchId() === 'branch-1'"
               (click)="selectBranch('branch-1')"
               (mouseenter)="onBranchHover($event, true)"
               (mouseleave)="onBranchHover($event, false)">
              <path class="branch-path"
                    d="M430,420 C360,400 280,380 210,310 C180,280 150,260 120,270"
                    stroke="#5a3d28" stroke-width="18" stroke-linecap="round" fill="none" />
              <path d="M280,370 C240,320 200,320 180,300"
                    stroke="#5a3d28" stroke-width="10" stroke-linecap="round" fill="none" />
              <!-- Blattknäuel Ast 1 -->
              <circle cx="150" cy="270" r="50" fill="#40916c" opacity="0.85" />
              <circle cx="120" cy="250" r="38" fill="#52b788" opacity="0.9" />
              <circle cx="190" cy="290" r="32" fill="#74c69d" opacity="0.8" />
              <!-- Interaktiver Marker -->
              <g class="node-marker" transform="translate(140, 260)">
                <circle cx="0" cy="0" r="22" class="marker-pulse" />
                <circle cx="0" cy="0" r="14" class="marker-core" />
                <text x="0" y="5" text-anchor="middle" class="marker-text">1</text>
              </g>
              <text x="140" y="210" text-anchor="middle" class="branch-label">Ast 1: Ursprung</text>
            </g>

            <!-- AST 2: Krone / Wipfel (Zentrum) -->
            <g class="branch-group"
               [class.active]="selectedBranchId() === 'branch-2'"
               (click)="selectBranch('branch-2')"
               (mouseenter)="onBranchHover($event, true)"
               (mouseleave)="onBranchHover($event, false)">
              <path class="branch-path"
                    d="M450,320 C440,250 460,180 450,110 C445,85 450,60 450,45"
                    stroke="#65452e" stroke-width="20" stroke-linecap="round" fill="none" />
              <path d="M445,220 C410,180 390,150 380,120"
                    stroke="#65452e" stroke-width="10" stroke-linecap="round" fill="none" />
              <path d="M455,200 C490,170 510,140 520,110"
                    stroke="#65452e" stroke-width="10" stroke-linecap="round" fill="none" />
              <!-- Blattknäuel Ast 2 -->
              <circle cx="450" cy="90" r="65" fill="#40916c" opacity="0.85" />
              <circle cx="410" cy="70" r="45" fill="#52b788" opacity="0.9" />
              <circle cx="490" cy="75" r="45" fill="#74c69d" opacity="0.85" />
              <!-- Interaktiver Marker -->
              <g class="node-marker" transform="translate(450, 75)">
                <circle cx="0" cy="0" r="22" class="marker-pulse" />
                <circle cx="0" cy="0" r="14" class="marker-core" />
                <text x="0" y="5" text-anchor="middle" class="marker-text">2</text>
              </g>
              <text x="450" y="25" text-anchor="middle" class="branch-label">Ast 2: Wipfel</text>
            </g>

            <!-- AST 3: Rechts (Ostast) -->
            <g class="branch-group"
               [class.active]="selectedBranchId() === 'branch-3'"
               (click)="selectBranch('branch-3')"
               (mouseenter)="onBranchHover($event, true)"
               (mouseleave)="onBranchHover($event, false)">
              <path class="branch-path"
                    d="M470,410 C540,390 620,370 690,300 C720,270 750,255 780,265"
                    stroke="#5a3d28" stroke-width="18" stroke-linecap="round" fill="none" />
              <path d="M620,360 C660,310 700,310 720,290"
                    stroke="#5a3d28" stroke-width="10" stroke-linecap="round" fill="none" />
              <!-- Blattknäuel Ast 3 -->
              <circle cx="750" cy="265" r="50" fill="#40916c" opacity="0.85" />
              <circle cx="780" cy="245" r="38" fill="#52b788" opacity="0.9" />
              <circle cx="710" cy="285" r="32" fill="#74c69d" opacity="0.8" />
              <!-- Interaktiver Marker -->
              <g class="node-marker" transform="translate(755, 255)">
                <circle cx="0" cy="0" r="22" class="marker-pulse" />
                <circle cx="0" cy="0" r="14" class="marker-core" />
                <text x="0" y="5" text-anchor="middle" class="marker-text">3</text>
              </g>
              <text x="755" y="205" text-anchor="middle" class="branch-label">Ast 3: Triebe</text>
            </g>
          </svg>
        </section>

        <!-- Subpage Content Card -->
        @if (selectedBranch(); as branch) {
          <section class="content-section">
            <mat-card class="subpage-card" appearance="outlined">
              <mat-card-header>
                <div mat-card-avatar class="subpage-avatar">
                  <mat-icon>{{ branch.icon }}</mat-icon>
                </div>
                <mat-card-title>{{ branch.title }}</mat-card-title>
                <mat-card-subtitle>{{ branch.subtitle }}</mat-card-subtitle>
              </mat-card-header>

              <mat-card-content>
                <div class="tag-row">
                  <mat-chip-set>
                    <mat-chip class="active-chip">
                      <mat-icon matChipAvatar>eco</mat-icon>
                      {{ branch.tag }}
                    </mat-chip>
                    <mat-chip>Unterseite aktiv</mat-chip>
                  </mat-chip-set>
                </div>

                <p class="description">{{ branch.description }}</p>

                <div class="placeholder-box">
                  <mat-icon class="placeholder-icon">construction</mat-icon>
                  <h4>Inhalt via NestJS Backend</h4>
                  <p>Bereit für dynamische Daten via <code>GET /api/branches/{{ branch.id }}</code>.</p>
                </div>
              </mat-card-content>

              <mat-card-actions align="end">
                <button mat-button (click)="clearSelection()">
                  <mat-icon>arrow_back</mat-icon> Zurück zur Gesamtansicht
                </button>
                <button mat-flat-button color="primary" (click)="notifyAction(branch.title)">
                  <mat-icon>explore</mat-icon> Ast erkunden
                </button>
              </mat-card-actions>
            </mat-card>
          </section>
        }
      </main>

      <!-- Dezent platzierte Versionsanzeige im Footer -->
      <footer class="footer">
        <span class="version-tag">Frontend v{{ frontendVersion }}</span>
        <span class="version-sep">•</span>
        <span class="version-tag">
          Backend {{ backendStatus().online ? ('v' + (backendStatus().version || '0.1.1')) : '(offline)' }}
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

    .logo-icon {
      color: #52b788;
      margin-right: 8px;
    }

    .logo-text {
      font-weight: 600;
      letter-spacing: 0.5px;
      background: linear-gradient(90deg, #74c69d, #d8f3dc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-right: 1.5rem;
    }

    .backend-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.8rem;
      padding: 4px 10px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #94a3b8;
    }

    .backend-badge .status-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #94a3b8;
    }

    .backend-badge.online {
      background: rgba(45, 106, 79, 0.25);
      border-color: rgba(82, 183, 136, 0.4);
      color: #74c69d;
    }

    .backend-badge.online .status-dot {
      background: #52b788;
      box-shadow: 0 0 8px #52b788;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .main-content {
      display: flex;
      flex: 1;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 1rem 2rem 2rem;
      gap: 2rem;
      transition: all 0.4s ease;
    }

    @media (min-width: 1024px) {
      .main-content.has-selection {
        flex-direction: row;
        align-items: flex-start;
        justify-content: center;
      }
      .main-content.has-selection .tree-section {
        flex: 1;
        max-width: 600px;
      }
      .main-content.has-selection .content-section {
        flex: 1;
        max-width: 500px;
        margin-top: 2rem;
      }
    }

    .tree-section {
      width: 100%;
      max-width: 800px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .tree-hint {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.9rem;
      color: #74c69d;
      margin-bottom: 0.5rem;
      background: rgba(82, 183, 136, 0.1);
      padding: 6px 14px;
      border-radius: 9999px;
      border: 1px solid rgba(82, 183, 136, 0.25);
    }

    .tree-svg {
      width: 100%;
      height: auto;
      filter: drop-shadow(0 15px 35px rgba(0, 0, 0, 0.6));
    }

    /* Äste Interaktivität */
    .branch-group {
      cursor: pointer;
      transition: filter 0.3s ease;
    }

    .branch-group:hover .branch-path {
      stroke: #8b5e3c;
      filter: drop-shadow(0 0 10px rgba(82, 183, 136, 0.8));
    }

    .branch-group.active .branch-path {
      stroke: #a26e46;
      filter: drop-shadow(0 0 14px rgba(116, 198, 157, 0.95));
    }

    .branch-group:hover .marker-pulse {
      transform: scale(1.3);
      opacity: 0.6;
    }

    .marker-pulse {
      fill: #74c69d;
      opacity: 0.35;
      transform-origin: center;
      transition: transform 0.3s ease, opacity 0.3s ease;
    }

    .marker-core {
      fill: #2d6a4f;
      stroke: #d8f3dc;
      stroke-width: 2.5;
    }

    .marker-text {
      fill: #fff;
      font-size: 13px;
      font-weight: 700;
      pointer-events: none;
    }

    .branch-label {
      fill: #d8f3dc;
      font-size: 14px;
      font-weight: 500;
      letter-spacing: 0.5px;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.8));
      pointer-events: none;
      transition: fill 0.3s ease;
    }

    .branch-group:hover .branch-label,
    .branch-group.active .branch-label {
      fill: #52b788;
      font-weight: 700;
    }

    /* Subpage Card */
    .content-section {
      width: 100%;
      max-width: 600px;
      animation: fadeIn 0.4s ease-out;
    }

    .subpage-card {
      background: rgba(22, 34, 28, 0.85);
      border: 1px solid rgba(82, 183, 136, 0.3);
      backdrop-filter: blur(14px);
      border-radius: 18px;
      padding: 12px;
      color: #e2e8f0;
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.5);
    }

    .subpage-avatar {
      background: #2d6a4f;
      color: #d8f3dc;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
    }

    .tag-row {
      margin: 12px 0;
    }

    .active-chip {
      background-color: rgba(82, 183, 136, 0.25) !important;
      color: #74c69d !important;
    }

    .description {
      font-size: 1.05rem;
      line-height: 1.6;
      color: #cbd5e1;
      margin: 1rem 0;
    }

    .placeholder-box {
      border: 1px dashed rgba(82, 183, 136, 0.4);
      background: rgba(0, 0, 0, 0.2);
      border-radius: 12px;
      padding: 1.5rem;
      text-align: center;
      margin: 1.5rem 0;
    }

    .placeholder-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: #74c69d;
      margin-bottom: 8px;
    }

    .placeholder-box h4 {
      margin: 0 0 6px 0;
      color: #d8f3dc;
    }

    .placeholder-box p {
      margin: 0;
      font-size: 0.9rem;
      color: #94a3b8;
    }

    /* Dezenter Footer */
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

    .version-tag {
      letter-spacing: 0.3px;
    }

    .version-sep {
      opacity: 0.4;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(15px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `]
})
export class AppComponent implements OnInit, AfterViewInit {
  @ViewChild('treeContainer') treeContainer!: ElementRef;

  private api = inject(TreeApiService);

  frontendVersion = environment.version;
  backendStatus = signal<BackendStatus>({ online: false, message: 'Initialisiere...' });

  branches: BranchData[] = [
    {
      id: 'branch-1',
      title: 'Ast 1: Wurzeln & Ursprung',
      subtitle: 'Fundament, Chronik & Entstehung',
      description: 'Dieser Ast repräsentiert die Herkunft, historische Wurzeln und grundlegende Konzepte des BigOldTree.',
      icon: 'history_edu',
      tag: 'Historie & Basis'
    },
    {
      id: 'branch-2',
      title: 'Ast 2: Krone & Vision',
      subtitle: 'Ausblick, Philosophie & Weitblick',
      description: 'Der Wipfel blickt in die Weite. Hier entsteht Raum für Zukunftsvisionen, Leitbilder und übergeordnete Ziele.',
      icon: 'visibility',
      tag: 'Zukunft & Vision'
    },
    {
      id: 'branch-3',
      title: 'Ast 3: Frische Triebe',
      subtitle: 'Projekte, Innovationen & Ideen',
      description: 'Die jüngsten Verzweigungen mit stetig neuen Trieben, aktuellen Experimenten und praktischen Umsetzungen.',
      icon: 'spa',
      tag: 'Aktuelle Triebe'
    }
  ];

  selectedBranchId = signal<string | null>(null);

  selectedBranch() {
    const id = this.selectedBranchId();
    return this.branches.find(b => b.id === id) ?? null;
  }

  ngOnInit(): void {
    // Health-Check gegen NestJS Backend ausführen
    this.api.checkHealth().subscribe(status => {
      this.backendStatus.set(status);
    });

    // Optional: Äste aus Backend laden, wenn verfügbar
    this.api.getBranches().subscribe(remoteBranches => {
      if (remoteBranches && remoteBranches.length > 0) {
        this.branches = remoteBranches;
      }
    });
  }

  ngAfterViewInit(): void {
    // Sanfte Intro-Animation des Baumes
    gsap.from('.trunk', {
      scaleY: 0,
      transformOrigin: 'bottom center',
      duration: 1.2,
      ease: 'power2.out'
    });

    gsap.from('.branch-group', {
      opacity: 0,
      y: 30,
      stagger: 0.2,
      duration: 1,
      ease: 'back.out(1.4)',
      delay: 0.6
    });

    // Kontinuierliches, feines Wiegen der Äste im Wind
    gsap.to('.branch-group', {
      rotation: '+=1.2',
      yoyo: true,
      repeat: -1,
      duration: 3.5,
      stagger: 0.4,
      ease: 'sine.inOut',
      transformOrigin: 'center bottom'
    });
  }

  selectBranch(id: string): void {
    this.selectedBranchId.set(id);

    // Fokus-Animation für den geklickten Ast
    gsap.fromTo(
      '.subpage-card',
      { opacity: 0, y: 25 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
    );
  }

  clearSelection(): void {
    this.selectedBranchId.set(null);
  }

  onBranchHover(event: MouseEvent, isEnter: boolean): void {
    const target = event.currentTarget as HTMLElement;
    if (isEnter) {
      gsap.to(target, {
        scale: 1.04,
        duration: 0.25,
        ease: 'power1.out',
        transformOrigin: 'center center'
      });
    } else {
      gsap.to(target, {
        scale: 1,
        duration: 0.25,
        ease: 'power1.out',
        transformOrigin: 'center center'
      });
    }
  }

  notifyAction(branchTitle: string): void {
    alert(`Aktion für "${branchTitle}" aufgerufen!`);
  }
}
