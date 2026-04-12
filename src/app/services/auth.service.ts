import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginDTO, AuthResponseDTO } from '../models/backend.models';

interface CurrentUser {
  userId: number;
  email: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<CurrentUser | null>(null);
  private tokenSubject = new BehaviorSubject<string | null>(null);

  public currentUser$ = this.currentUserSubject.asObservable();
  public token$ = this.tokenSubject.asObservable();

  constructor(private http: HttpClient) {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
      this.tokenSubject.next(token);
      this.currentUserSubject.next(JSON.parse(user));
    }
  }

  login(credentials: LoginDTO): Observable<AuthResponseDTO> {
    console.log('Attempting login with credentials:', { email: credentials.email });
    return this.http.post<AuthResponseDTO>(`${environment.apiUrl}/Auth/login`, credentials)
      .pipe(
        tap(response => {
          console.log('Login response received:', response);
          if (response && response.token) {
            console.log('Setting session with token:', response.token.substring(0, 20) + '...');
            this.setSession(response);
          }
        })
      );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.tokenSubject.next(null);
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp > currentTime;
    } catch {
      return false;
    }
  }

  getToken(): string | null {
    return this.tokenSubject.value || localStorage.getItem('token');
  }

  getCurrentUser(): CurrentUser | null {
    return this.currentUserSubject.value;
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user ? user.role === role : false;
  }

  private setSession(authResult: AuthResponseDTO): void {
    const user: CurrentUser = {
      userId: authResult.userId,
      email: authResult.email,
      role: authResult.role
    };
    
    localStorage.setItem('token', authResult.token);
    localStorage.setItem('user', JSON.stringify(user));
    
    this.tokenSubject.next(authResult.token);
    this.currentUserSubject.next(user);
  }
}