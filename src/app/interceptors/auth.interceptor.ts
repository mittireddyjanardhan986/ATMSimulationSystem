import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authService.getToken();
    
    if (token && this.shouldAddToken(req.url)) {
      //console.log('Adding auth token to request:', req.url);
      const authReq = req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`)
      });
      return next.handle(authReq);
    } else {
      //console.log('No token added to request:', req.url);
    }
    
    return next.handle(req);
  }

  private shouldAddToken(url: string): boolean {
    // Skip auth for public ATM card validation
    if (url.includes('/ATMCard/card/')) {
      return false;
    }
    
    // Add token for admin/manager endpoints
    return url.includes('/Admin') || url.includes('/Customer') || url.includes('/Banks') || url.includes('/Accounts') || url.includes('/ATMCard') || url.includes('/OTP/') || url.includes('/Transaction');
  }
}