import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { BranchData, BackendStatus } from '../models/tree.model';

@Injectable({
  providedIn: 'root'
})
export class TreeApiService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  /**
   * Health Check gegen das NestJS-Backend (GET /api/health)
   */
  checkHealth(): Observable<BackendStatus> {
    return this.http.get<{ status: string; version?: string; timestamp?: string }>(`${this.baseUrl}/health`).pipe(
      timeout(3000),
      map(res => ({
        online: true,
        message: res.status,
        version: res.version,
        timestamp: res.timestamp
      })),
      catchError(() => of({ online: false, message: 'Backend offline (Lokal/Demo-Modus)' }))
    );
  }

  /**
   * Lädt Äste vom NestJS-Backend (GET /api/branches)
   */
  getBranches(): Observable<BranchData[]> {
    return this.http.get<BranchData[]>(`${this.baseUrl}/branches`).pipe(
      timeout(3000),
      catchError(() => of([]))
    );
  }

  /**
   * Lädt Details zu einem Ast (GET /api/branches/:id)
   */
  getBranchById(id: string): Observable<BranchData | null> {
    return this.http.get<BranchData>(`${this.baseUrl}/branches/${id}`).pipe(
      timeout(3000),
      catchError(() => of(null))
    );
  }
}
