import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { 
  LoginDTO, 
  AuthResponseDTO,
  CreateCustomerDTO,
  GetAllCustomerDTO,
  CreateTransactionDTO,
  GetTransactionDTO,
  CreateBankDTO,
  GetAllBankDTO,
  CreateAccountDTO,
  GetAllAccountDTO,
  UpdateAccountDTO,
  CreateATMCardDTO,
  GetAllATMCardDTO,
  GenerateOTPDTO,
  ValidateOTPWithDTO,
  GetAllOTPWithDTO,
  OtpPurpose
} from '../models/backend.models';

@Injectable({
  providedIn: 'root'
})
export class BackendApiService {
  constructor(private http: HttpClient) {}

  // Auth APIs
  login(credentials: LoginDTO): Observable<AuthResponseDTO> {
    return this.http.post<AuthResponseDTO>(`${environment.apiUrl}/Auth/login`, credentials);
  }

  // Customer APIs
  createCustomer(customer: CreateCustomerDTO): Observable<any> {
    const params = new HttpParams()
      .set('FirstName', customer.firstName)
      .set('LastName', customer.lastName)
      .set('MobileNumber', customer.mobileNumber)
      .set('AadharNumber', customer.aadharNumber)
      .set('PANNumber', customer.panNumber || '')
      .set('Email', customer.email);
    
    return this.http.post(`${environment.apiUrl}/Customer`, null, { params });
  }

  createCustomerWithFiles(formData: FormData,params:HttpParams): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Customer`, formData,{params:params});
  }

  updateCustomer(customerId: string, formData: FormData): Observable<any> {
    console.log('API: Updating customer with ID:', customerId);
    return this.http.put(`${environment.apiUrl}/Customer/custid?custid=${customerId}`, formData).pipe(
      tap(response => console.log('API: Update customer response:', response)),
      catchError(error => {
        console.error('API: Update customer error:', error);
        return throwError(error);
      })
    );
  }

  deleteCustomer(customerId: string): Observable<any> {
    console.log('API: Deleting customer with ID:', customerId);
    return this.http.delete(`${environment.apiUrl}/Customer/custid?cid=${customerId}`).pipe(
      tap(response => console.log('API: Delete customer response:', response)),
      catchError(error => {
        console.error('API: Delete customer error:', error);
        return throwError(error);
      })
    );
  }

  getAllCustomers(): Observable<GetAllCustomerDTO[]> {
    return this.http.get<GetAllCustomerDTO[]>(`${environment.apiUrl}/Customer`);
  }

  getCustomerById(custId: string): Observable<GetAllCustomerDTO> {
    const params = new HttpParams().set('custid', custId);
    return this.http.get<GetAllCustomerDTO>(`${environment.apiUrl}/Customer/custid`, { params });
  }

  // Bank APIs
  createBank(bank: CreateBankDTO): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Banks`, bank);
  }

  getAllBanks(): Observable<GetAllBankDTO[]> {
    return this.http.get<GetAllBankDTO[]>(`${environment.apiUrl}/Banks`);
  }

  getBankById(id: number): Observable<GetAllBankDTO> {
    return this.http.get<GetAllBankDTO>(`${environment.apiUrl}/Banks/${id}`);
  }

  // Account APIs
  createAccount(account: CreateAccountDTO): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Accounts`, account);
  }

  getAllAccounts(): Observable<GetAllAccountDTO[]> {
    return this.http.get<GetAllAccountDTO[]>(`${environment.apiUrl}/Accounts`);
  }

  getAccountByNumber(accountNumber: string): Observable<GetAllAccountDTO> {
    return this.http.get<GetAllAccountDTO>(`${environment.apiUrl}/Accounts/${accountNumber}`);
  }

  getAccountsByCustomerId(customerId: string): Observable<GetAllAccountDTO[]> {
    return this.http.get<GetAllAccountDTO[]>(`${environment.apiUrl}/Accounts/customer/${customerId}`);
  }

  updateAccount(updateData: UpdateAccountDTO): Observable<any> {
    console.log('API: Updating account:', updateData);
    return this.http.put(`${environment.apiUrl}/Accounts`, updateData).pipe(
      tap(response => console.log('API: Update account response:', response)),
      catchError(error => {
        console.error('API: Update account error:', error);
        return throwError(error);
      })
    );
  }

  // ATM Card APIs
  createATMCard(card: CreateATMCardDTO): Observable<any> {
    return this.http.post(`${environment.apiUrl}/ATMCard`, card, { responseType: 'text' });
  }

  getATMCardByAccount(accountNumber: string): Observable<GetAllATMCardDTO> {
    return this.http.get<GetAllATMCardDTO>(`${environment.apiUrl}/ATMCard/account/${accountNumber}`);
  }
  getAllATMCard(): Observable<GetAllATMCardDTO[]> {
    return this.http.get<GetAllATMCardDTO[]>(`${environment.apiUrl}/ATMCard`);
  }

  updateATMCard(updateData: { cardnumber: string, status: number }): Observable<any> {
    console.log('API: Updating ATM card:', updateData);
    return this.http.put(`${environment.apiUrl}/ATMCard`, updateData).pipe(
      tap(response => console.log('API: Update ATM card response:', response)),
      catchError(error => {
        console.error('API: Update ATM card error:', error);
        return throwError(error);
      })
    );
  }

  validateATMCard(cardNumber: string): Observable<any> {
    return this.http.get(`${environment.apiUrl}/ATMCard/card/${cardNumber}`).pipe(
      catchError(error => {
        // Only log unexpected errors, not 404 (card not found)
        if (error.status !== 404) {
          console.error('ATM Card validation API error:', error);
        }
        return throwError(error);
      })
    );
  }

  // Transaction APIs
  processTransaction(transaction: CreateTransactionDTO): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Transaction`, transaction);
  }

  getTransactionsByAccount(accountNumber: string): Observable<GetTransactionDTO[]> {
    return this.http.get<GetTransactionDTO[]>(`${environment.apiUrl}/Transaction/account/${accountNumber}`);
  }

  // OTP APIs
  generateOTP(otpRequest: GenerateOTPDTO): Observable<any> {
    return this.http.post(`${environment.apiUrl}/OTP/Generate`, otpRequest);
  }

  validateOTP(otpValidation: ValidateOTPWithDTO): Observable<any> {
    console.log('OTP Validation Request:', JSON.stringify(otpValidation, null, 2));
    return this.http.post(`${environment.apiUrl}/OTP/Validate`, otpValidation).pipe(
      tap(response => console.log('OTP Validation Success:', response)),
      catchError(error => {
        console.error('OTP Validation Error Details:', {
          status: error.status,
          statusText: error.statusText,
          error: error.error,
          url: error.url,
          requestPayload: otpValidation
        });
        return throwError(error);
      })
    );
  }

  getAllOTPs(): Observable<GetAllOTPWithDTO[]> {
    return this.http.get<GetAllOTPWithDTO[]>(`${environment.apiUrl}/OTP`);
  }

  // Admin APIs
  createManager(manager: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Admin/managers`, manager, { responseType: 'text' });
  }

  getAllManagers(): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/Admin`);
  }

  updateBank(bankId: number, bankData: any): Observable<any> {
    return this.http.put(`${environment.apiUrl}/Banks/${bankId}`, bankData);
  }

  deleteBank(bankId: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/Banks/${bankId}`);
  }

  getAllTransactions(): Observable<GetTransactionDTO[]> {
    return this.http.get<GetTransactionDTO[]>(`${environment.apiUrl}/Transaction`);
  }

  // Audit Log APIs
  getAllAuditLogs(): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/AuditLogs`);
  }

  getAuditLogsByAccount(accountNumber: string): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/AuditLogs/account/${accountNumber}`);
  }

  // OTP Verification APIs for Customer Creation
  sendCustomerVerificationOTP(mobile: string, email: string, customerId?: string): Observable<any> {
    const otpRequest: GenerateOTPDTO = {
      number: mobile,
      Purpose: OtpPurpose.Registration,
      CustomerId: customerId,
      Email: email
    };
    return this.generateOTP(otpRequest);
  }

  verifyCustomerOTP(mobile: string, otp: string, email?: string): Observable<any> {
    const otpValidation: ValidateOTPWithDTO = {
      otp: otp,
      mobileNumber: mobile,
      purpose: OtpPurpose.Registration,
      ...(email && { email: email })
    };
    return this.validateOTP(otpValidation);
  }
}