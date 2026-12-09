import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <main class="container">
      <div class="card">
        <h1>👋 Hello World</h1>
        <p>Angular Frontend erfolgreich bereitgestellt via GitHub Actions &amp; GitHub Pages.</p>
        <span class="badge">hello-ai-mcp</span>
      </div>
    </main>
  `,
  styles: [`
    .container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #1e1e2f 0%, #121217 100%);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      margin: 0;
      color: #fff;
    }
    .card {
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 3rem 4rem;
      border-radius: 1.5rem;
      text-align: center;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
    }
    h1 {
      font-size: 2.75rem;
      margin-bottom: 0.75rem;
      background: linear-gradient(90deg, #dd0031, #c3002f);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    p {
      font-size: 1.15rem;
      color: #cbd5e1;
      margin-bottom: 1.5rem;
    }
    .badge {
      display: inline-block;
      padding: 0.4rem 1rem;
      font-size: 0.85rem;
      background: rgba(221, 0, 49, 0.15);
      color: #ff4d6d;
      border: 1px solid rgba(221, 0, 49, 0.3);
      border-radius: 9999px;
      font-family: monospace;
    }
  `]
})
export class AppComponent {}
