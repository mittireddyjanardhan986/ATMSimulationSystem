import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { 
  Customer, 
  Bank, 
  Account, 
  ATMCard,
  Transaction,
  OTPVerification
} from '../models/simple.models';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  constructor(private http: HttpClient) {}

  // Customer APIs
  createCustomer(firstName: string, lastName: string, mobileNumber: string, aadharNumber: string, panNumber: string, email: string): Observable<any> {
    const params = new HttpParams()
      .set('FirstName', firstName)
      .set('LastName', lastName)
      .set('MobileNumber', mobileNumber)
      .set('AadharNumber', aadharNumber)
      .set('PANNumber', panNumber)
      .set('Email', email);
    return this.http.post(`${environment.apiUrl}/Customer`, null, { params });
  }

  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${environment.apiUrl}/Customer`);
  }

  getCustomer(custId: string): Observable<Customer> {
    return this.http.get<Customer>(`${environment.apiUrl}/Customer/custid?custid=${custId}`);
  }

  updateCustomer(custId: string, customerId: string, mobileNumber: string): Observable<any> {
    const params = new HttpParams()
      .set('custid', custId)
      .set('CustomerId', customerId)
      .set('MobileNumber', mobileNumber);
    return this.http.put(`${environment.apiUrl}/Customer/custid`, null, { params });
  }

  deleteCustomer(custId: string): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/Customer/custid?custid=${custId}`);
  }

  // Bank APIs
  createBank(bank: Bank): Observable<Bank> {
    return this.http.post<Bank>(`${environment.apiUrl}/Banks`, bank);
  }

  getBanks(): Observable<Bank[]> {
    return this.http.get<Bank[]>(`${environment.apiUrl}/Banks`);
  }

  getBank(id: number): Observable<Bank> {
    return this.http.get<Bank>(`${environment.apiUrl}/Banks/${id}`);
  }

  updateBank(id: number, bank: Bank): Observable<Bank> {
    return this.http.put<Bank>(`${environment.apiUrl}/Banks/${id}`, bank);
  }

  getBankByIfsc(ifscCode: string): Observable<Bank> {
    return this.http.get<Bank>(`${environment.apiUrl}/Banks/ifsc/${ifscCode}`);
  }

  deleteBank(id: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/Banks/${id}`);
  }

  // Account APIs
  createAccount(account: Account): Observable<Account> {
    return this.http.post<Account>(`${environment.apiUrl}/Accounts`, account);
  }

  getAccounts(): Observable<Account[]> {
    return this.http.get<Account[]>(`${environment.apiUrl}/Accounts`);
  }

  updateAccount(account: Account): Observable<Account> {
    return this.http.put<Account>(`${environment.apiUrl}/Accounts`, account);
  }

  getAccountByNumber(accountNumber: string): Observable<Account> {
    return this.http.get<Account>(`${environment.apiUrl}/Accounts/${accountNumber}`);
  }

  getAccountsByCustomer(customerId: string): Observable<Account[]> {
    return this.http.get<Account[]>(`${environment.apiUrl}/Accounts/customer/${customerId}`);
  }

  deleteAccount(accountNumber: string): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/Accounts/${accountNumber}`);
  }

  // ATM Card APIs
  createATMCard(atmCard: ATMCard): Observable<ATMCard> {
    return this.http.post<ATMCard>(`${environment.apiUrl}/ATMCard`, atmCard);
  }

  getATMCardByAccount(accountNumber: string): Observable<ATMCard> {
    return this.http.get<ATMCard>(`${environment.apiUrl}/ATMCard/account/${accountNumber}`);
  }

  // Transaction APIs
  getTransactionsByAccount(accountNumber: string): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${environment.apiUrl}/Transaction/account/${accountNumber}`);
  }

  setDefaultPin(data: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Transaction`, data);
  }

  defaultPinSetSuccessful(data: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Transaction`, data);
  }

  withdrawal(data: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Transaction`, data);
  }

  deposit(data: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Transaction`, data);
  }

  accountTransfer(data: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Transaction`, data);
  }

  miniStatement(data: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Transaction`, data);
  }

  balanceEnquiry(data: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Transaction`, data);
  }

  pinChange(data: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Transaction`, data);
  }

  forgotPin(data: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Transaction`, data);
  }

  // OTP APIs
  generateOTP(data: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/OTP/Generate`, data);
  }

  validateOTP(data: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/OTP/Validate`, data);
  }

  getAllOTPs(): Observable<OTPVerification[]> {
    return this.http.get<OTPVerification[]>(`${environment.apiUrl}/OTP`);
  }

  // Audit Log APIs
  getAllAuditLogs(): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/AuditLogs`);
  }

  getAuditLogsByAccount(accountNumber: string): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/AuditLogs/account/${accountNumber}`);
  }

  // Admin APIs
  createManager(manager: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Admin/managers`, manager);
  }
}