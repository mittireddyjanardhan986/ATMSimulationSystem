import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { firstValueFrom } from 'rxjs';
import { CardStatus } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ApiIntegrationService {
  constructor(
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  // Authentication Examples
  async loginAsAdmin(email: string, password: string): Promise<any> {
    try {
      const response = await firstValueFrom(this.authService.login({ email, password }));
      return response;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  // Bank Management Examples
  async createNewBank(bankName: string, ifscCode: string, branch: string): Promise<any> {
    try {
      const bank = { bankId: 0, bankName, ifscCode, branch };
      const response = await firstValueFrom(this.apiService.createBank(bank));
      return response;
    } catch (error) {
      console.error('Bank creation failed:', error);
      throw error;
    }
  }

  async getAllBanks(): Promise<any[]> {
    try {
      const banks = await firstValueFrom(this.apiService.getBanks());
      return banks;
    } catch (error) {
      console.error('Failed to fetch banks:', error);
      return [];
    }
  }

  // Customer Management Examples
  async createNewCustomer(
    firstName: string,
    lastName: string,
    mobileNumber: string,
    aadharNumber: string,
    panNumber: string,
    email: string
  ): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.apiService.createCustomer(firstName, lastName, mobileNumber, aadharNumber, panNumber, email)
      );
      return response;
    } catch (error) {
      console.error('Customer creation failed:', error);
      throw error;
    }
  }

  async getAllCustomers(): Promise<any[]> {
    try {
      const customers = await firstValueFrom(this.apiService.getCustomers());
      return customers;
    } catch (error) {
      console.error('Failed to fetch customers:', error);
      return [];
    }
  }

  // Account Management Examples
  async createNewAccount(customerId: string, bankId: number, initialBalance: number): Promise<any> {
    try {
      const account = {
        accountNumber: this.generateAccountNumber(),
        customerId,
        accountType: 0, // Savings
        balance: initialBalance,
        bankId,
        status: 0, // Active
        createdAt: new Date(),
        updatedAt: new Date()
      };
      const response = await firstValueFrom(this.apiService.createAccount(account));
      return response;
    } catch (error) {
      console.error('Account creation failed:', error);
      throw error;
    }
  }

  async getAllAccounts(): Promise<any[]> {
    try {
      const accounts = await firstValueFrom(this.apiService.getAccounts());
      return accounts;
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
      return [];
    }
  }

  // ATM Card Management Examples
  async issueATMCard(accountNumber: string): Promise<any> {
    try {
      const card = {
        cardId: 0,
        cardNumber: this.generateCardNumber(),
        accountNumber,
        cvv: this.generateCVV(),
        expiryDate: new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000).toDateString(), // 5 years
        status: CardStatus.Active.toString(), // Active
        wrongPinAttempts: 0,
        allowedPinAttempts: 3,
        pinHash: '',
        isDefaultPinChanged: false,
        numberOfTransactions: 0
      };
      const response = await firstValueFrom(this.apiService.createATMCard(card));
      return response;
    } catch (error) {
      console.error('ATM card issuance failed:', error);
      throw error;
    }
  }

  // OTP Management Examples
  async generateOTPForPinReset(mobileNumber: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.apiService.generateOTP({ mobileNumber, purpose: 'ForgotPin' })
      );
      return response;
    } catch (error) {
      console.error('OTP generation failed:', error);
      throw error;
    }
  }

  async validateOTPForPinReset(mobileNumber: string, otpCode: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.apiService.validateOTP({ mobileNumber, otpCode, purpose: 'ForgotPin' })
      );
      return response;
    } catch (error) {
      console.error('OTP validation failed:', error);
      throw error;
    }
  }

  // Transaction Examples
  async performWithdrawal(cardNumber: string, pin: string, amount: number): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.apiService.withdrawal({ cardNumber, pin, amount })
      );
      return response;
    } catch (error) {
      console.error('Withdrawal failed:', error);
      throw error;
    }
  }

  async performDeposit(cardNumber: string, pin: string, amount: number): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.apiService.deposit({ cardNumber, pin, amount })
      );
      return response;
    } catch (error) {
      console.error('Deposit failed:', error);
      throw error;
    }
  }

  async performTransfer(cardNumber: string, pin: string, toAccountNumber: string, amount: number): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.apiService.accountTransfer({ cardNumber, pin, amount, toAccountNumber })
      );
      return response;
    } catch (error) {
      console.error('Transfer failed:', error);
      throw error;
    }
  }

  async getBalanceInquiry(cardNumber: string, pin: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.apiService.balanceEnquiry({ cardNumber, pin })
      );
      return response;
    } catch (error) {
      console.error('Balance inquiry failed:', error);
      throw error;
    }
  }

  async getMiniStatement(cardNumber: string, pin: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.apiService.miniStatement({ cardNumber, pin })
      );
      return response;
    } catch (error) {
      console.error('Mini statement failed:', error);
      throw error;
    }
  }

  async changePIN(cardNumber: string, oldPin: string, newPin: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.apiService.pinChange({ cardNumber, oldPin, newPin })
      );
      return response;
    } catch (error) {
      console.error('PIN change failed:', error);
      throw error;
    }
  }

  // Admin Functions
  async createManager(email: string, fullName: string): Promise<any> {
    try {
      const manager = {
        email,
        fullName,
        password: this.generatePassword()
      };
      const response = await firstValueFrom(this.apiService.createManager(manager));
      return response;
    } catch (error) {
      console.error('Manager creation failed:', error);
      throw error;
    }
  }

  // Reporting Functions
  async getAllOTPs(): Promise<any[]> {
    try {
      const otps = await firstValueFrom(this.apiService.getAllOTPs());
      return otps;
    } catch (error) {
      console.error('Failed to fetch OTPs:', error);
      return [];
    }
  }

  async getAllAuditLogs(): Promise<any[]> {
    try {
      const logs = await firstValueFrom(this.apiService.getAllAuditLogs());
      return logs;
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
      return [];
    }
  }

  async getTransactionsByAccount(accountNumber: string): Promise<any[]> {
    try {
      const transactions = await firstValueFrom(this.apiService.getTransactionsByAccount(accountNumber));
      return transactions;
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      return [];
    }
  }

  // Helper Methods
  private generateAccountNumber(): string {
    return Math.floor(Math.random() * 100000000000).toString();
  }

  private generateCardNumber(): string {
    return Array.from({length: 4}, () => 
      Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    ).join('');
  }

  private generateCVV(): string {
    return Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  }

  private generatePassword(): string {
    return Math.random().toString(36).slice(-8);
  }
}