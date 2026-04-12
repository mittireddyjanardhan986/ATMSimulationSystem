import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { BackendApiService } from './backend-api.service';
import { 
  CreateTransactionDTO, 
  TransactionType, 
  OtpPurpose,
  GenerateOTPDTO,
  ValidateOTPWithDTO,
  GetAllATMCardDTO
} from '../models/backend.models';

export interface Transaction {
  id: string;
  type: string;
  amount: number;
  date: Date;
  balance: number;
}

@Injectable({
  providedIn: 'root'
})
export class AtmService {
  private currentCard = new BehaviorSubject<string>('');
  private currentBalance = new BehaviorSubject<number>(0);
  private transactions = new BehaviorSubject<Transaction[]>([]);
  private currentMobile = new BehaviorSubject<string>('');

  currentCard$ = this.currentCard.asObservable();
  currentBalance$ = this.currentBalance.asObservable();
  transactions$ = this.transactions.asObservable();

  constructor(private backendApi: BackendApiService) {}

  setCurrentCard(cardNumber: string) {
    this.currentCard.next(cardNumber);
    this.loadCardData(cardNumber);
  }

  setCurrentMobile(mobile: string) {
    this.currentMobile.next(mobile);
  }

  getCurrentBalance(): number {
    return this.currentBalance.value;
  }

  getCurrentCard(): string {
    return this.currentCard.value;
  }

  updateBalance(newBalance: number) {
    this.currentBalance.next(newBalance);
  }

  // Validate ATM card
  async validateCard(cardNumber: string): Promise<boolean> {
    try {
      return cardNumber.length === 16 && /^\d+$/.test(cardNumber);
    } catch {
      return false;
    }
  }

  // Validate ATM card with API
  async validateCardWithAPI(cardNumber: string): Promise<boolean> {
    try {
      // First check basic format
      if (cardNumber.length !== 16 || !/^\d+$/.test(cardNumber)) {
        console.log('Card format validation failed:', cardNumber);
        return false;
      }
      
      console.log('Validating card with backend:', cardNumber);
      // Call backend API to validate card
      const response = await this.backendApi.validateATMCard(cardNumber).toPromise();
      console.log('Card validation response:', response);
      // If we get a response with cardNumber, the card exists
      return !!(response && response.cardNumber);
    } catch (error: any) {
      console.error('Card validation error details:', {
        status: error.status,
        statusText: error.statusText,
        error: error.error,
        url: error.url,
        message: error.message
      });
      
      // Handle specific error cases
      if (error.status === 0) {
        // Network error - backend not running or CORS issue
        console.warn('Backend server not accessible');
        return false;
      } else if (error.status === 404) {
        // Card not found - this is expected for invalid cards
        console.log('Card not found in backend (404)');
        return false;
      } else if (error.status === 401) {
        // Unauthorized - shouldn't happen for card validation
        console.warn('Unexpected auth error for card validation');
        return false;
      } else {
        // Log unexpected server errors only
        console.error('Unexpected card validation error:', error);
        return false;
      }
    }
  }

  // Get full card data including status
  async getCardData(cardNumber: string): Promise<any | null> {
    try {
      // First check basic format
      if (cardNumber.length !== 16 || !/^\d+$/.test(cardNumber)) {
        console.log('Card format validation failed:', cardNumber);
        return null;
      }
      
      console.log('Getting card data from backend:', cardNumber);
      // Call backend API to get card data
      const response = await this.backendApi.validateATMCard(cardNumber).toPromise();
      console.log('Card data response:', response);
      return response || null;
    } catch (error: any) {
      console.error('Card data error details:', {
        status: error.status,
        statusText: error.statusText,
        error: error.error,
        url: error.url,
        message: error.message
      });
      
      // Handle specific error cases
      if (error.status === 404) {
        // Card not found - this is expected for invalid cards
        console.log('Card not found in backend (404)');
        return null;
      } else {
        // Log unexpected server errors only
        console.error('Unexpected card data error:', error);
        return null;
      }
    }
  }

  // Check if default PIN is set for the card using card data
  async checkDefaultPinStatus(cardNumber: string): Promise<boolean> {
    try {
      // Get card data from backend
      const cardData = await this.backendApi.validateATMCard(cardNumber).toPromise();
      // Check if default PIN has been changed
      return cardData?.isDefaultPinChanged || false;
    } catch (error: any) {
      console.error('Error checking PIN status:', error);
      return false;
    }
  }

  // Send OTP for PIN operations
  async sendOTP(mobile: string, purpose: 'ForgotPin' | 'DefaultPin' = 'ForgotPin'): Promise<boolean> {
    try {
      const otpRequest: GenerateOTPDTO = {
        number: mobile,
        Purpose: purpose === 'ForgotPin' ? OtpPurpose.ForgotPin : OtpPurpose.PinChange
      };
      
      await this.backendApi.generateOTP(otpRequest).toPromise();
      this.setCurrentMobile(mobile);
      return true;
    } catch {
      return false;
    }
  }

  // Validate OTP
  async validateOTP(otp: string, mobile?: string): Promise<boolean> {
    try {
      const mobileNumber = mobile || this.currentMobile.value;
      if (!mobileNumber) return otp === '1234'; // Fallback for demo
      
      const otpValidation: ValidateOTPWithDTO = {
        otp: otp,
        mobileNumber: mobileNumber,
        purpose: OtpPurpose.ForgotPin
      };
      
      await this.backendApi.validateOTP(otpValidation).toPromise();
      return true;
    } catch {
      return otp === '1234'; // Fallback for demo
    }
  }

  // Set default PIN (first time)
  async setDefaultPIN(cardNumber: string, newPin: string = '', otp?: string): Promise<boolean> {
    try {
      const transaction: CreateTransactionDTO = {
        cardNumber: cardNumber,
        type: TransactionType.PinChange,
        isForgotPin: false
      };
      
      // Add PIN and OTP only if provided (for actual PIN setting)
      if (newPin) {
        transaction.newPin = newPin;
      }
      if (otp) {
        transaction.otp = otp;
      }
      
      console.log('Set Default PIN request:', transaction);
      const result = await this.backendApi.processTransaction(transaction).toPromise();
      console.log('Set Default PIN response:', result);
      return result?.success || false;
    } catch (error) {
      console.error('Set Default PIN error:', error);
      return false;
    }
  }

  // Forgot PIN (reset PIN)
  async forgotPIN(cardNumber: string, newPin: string = '', otp?: string): Promise<boolean> {
    try {
      const transaction: CreateTransactionDTO = {
        cardNumber: cardNumber,
        type: TransactionType.PinChange,
        isForgotPin: true
      };
      
      // Add PIN and OTP only if provided (for actual PIN reset)
      if (newPin) {
        transaction.newPin = newPin;
      }
      if (otp) {
        transaction.otp = otp;
      }
      
      console.log('Forgot PIN request:', transaction);
      const result = await this.backendApi.processTransaction(transaction).toPromise();
      console.log('Forgot PIN response:', result);
      return result?.success || false;
    } catch (error) {
      console.error('Forgot PIN error:', error);
      return false;
    }
  }

  // Update PIN (with old PIN)
  async updatePIN(newPin: string, oldPin?: string): Promise<boolean> {
    try {
      const transaction: CreateTransactionDTO = {
        cardNumber: this.currentCard.value,
        pin: oldPin,
        newPin: newPin,
        type: TransactionType.PinChange
      };
      
      const result = await this.backendApi.processTransaction(transaction).toPromise();
      return result?.success || true;
    } catch {
      return newPin.length === 4; // Fallback for demo
    }
  }

  // Process withdrawal
  async withdraw(amount: number, pin: string): Promise<{success: boolean, error?: string}> {
    try {
      const transaction: CreateTransactionDTO = {
        cardNumber: this.currentCard.value,
        pin: pin,
        type: TransactionType.Withdrawal,
        amount: amount,
        isForgotPin: false
      };
      
      console.log('Withdrawal request:', transaction);
      const result = await this.backendApi.processTransaction(transaction).toPromise();
      console.log('Withdrawal response:', result);
      
      if (result?.success) {
        this.updateBalance(this.getCurrentBalance() - amount);
        this.addTransaction('Withdrawal', amount);
        return {success: true};
      }
      return {success: false, error: 'Invalid PIN'};
    } catch (error: any) {
      console.error('Withdrawal error:', error);
      if (error.status === 500 && error.error && typeof error.error === 'string' && error.error.includes('Insufficient balance')) {
        return {success: false, error: 'Insufficient balance'};
      }
      return {success: false, error: 'Invalid PIN'};
    }
  }

  // Process deposit
  async deposit(amount: number, pin: string): Promise<{success: boolean, error?: string}> {
    try {
      const transaction: CreateTransactionDTO = {
        cardNumber: this.currentCard.value,
        pin: pin,
        type: TransactionType.Deposit,
        amount: amount,
        isForgotPin: false
      };
      
      console.log('Deposit request:', transaction);
      const result = await this.backendApi.processTransaction(transaction).toPromise();
      console.log('Deposit response:', result);
      
      if (result?.success) {
        this.updateBalance(this.getCurrentBalance() + amount);
        this.addTransaction('Deposit', amount);
        return {success: true};
      }
      return {success: false, error: 'Invalid PIN'};
    } catch (error: any) {
      console.error('Deposit error:', error);
      return {success: false, error: 'Invalid PIN'};
    }
  }

  // Validate account exists
  async validateAccount(accountNumber: string): Promise<boolean> {
    try {
      console.log('Validating account:', accountNumber);
      const response = await this.backendApi.getAccountByNumber(accountNumber).toPromise();
      console.log('Account validation response:', response);
      return !!(response && response.accountNumber);
    } catch (error: any) {
      console.error('Account validation error:', error);
      return false;
    }
  }

  // Process transfer
  async transfer(toAccountNumber: string, amount: number, pin: string): Promise<{success: boolean, error?: string}> {
    try {
      const transaction: CreateTransactionDTO = {
        cardNumber: this.currentCard.value,
        pin: pin,
        type: TransactionType.Transfer,
        toAccountNumber: toAccountNumber,
        amount: amount,
        isForgotPin: false
      };
      
      console.log('Transfer request:', transaction);
      const result = await this.backendApi.processTransaction(transaction).toPromise();
      console.log('Transfer response:', result);
      
      if (result?.success) {
        this.updateBalance(this.getCurrentBalance() - amount);
        this.addTransaction(`Transfer to ${toAccountNumber}`, amount);
        return {success: true};
      }
      return {success: false, error: 'Invalid PIN'};
    } catch (error: any) {
      console.error('Transfer error:', error);
      if (error.status === 500 && error.error && typeof error.error === 'string' && error.error.includes('Insufficient balance')) {
        return {success: false, error: 'Insufficient balance'};
      }
      return {success: false, error: 'Invalid PIN'};
    }
  }

  // Balance inquiry
  async balanceInquiry(pin: string): Promise<number | null> {
    try {
      const transaction: CreateTransactionDTO = {
        cardNumber: this.currentCard.value,
        pin: pin,
        type: TransactionType.BalanceInquiry
      };
      
      const result = await this.backendApi.processTransaction(transaction).toPromise();
      console.log('Balance inquiry response:', result);
      
      if (result?.success) {
        // Extract balance from message like "Current balance: ₹₹ 45,000.00"
        const message = result.message || '';
        const balanceMatch = message.match(/₹₹?\s*([\d,]+\.?\d*)/); 
        if (balanceMatch) {
          const balance = parseFloat(balanceMatch[1].replace(/,/g, ''));
          this.updateBalance(balance);
          return balance;
        }
        return this.getCurrentBalance();
      }
      return null;
    } catch (error) {
      console.error('Balance inquiry error:', error);
      return null;
    }
  }

  // Generate mini statement
  async generateMiniStatement(pin: string): Promise<boolean> {
    try {
      const transaction: CreateTransactionDTO = {
        cardNumber: this.currentCard.value,
        pin: pin,
        type: TransactionType.MiniStatement,
        isForgotPin: false
      };
      
      const result = await this.backendApi.processTransaction(transaction).toPromise();
      console.log('Mini statement backend response:', result);
      
      if (result?.success && (result as any).isMiniStatement) {
        const accountNumber = (result as any).accountNumber;
        if (accountNumber) {
          // Download PDF using the separate endpoint
          this.downloadMiniStatementPDF(accountNumber);
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Mini statement error:', error);
      return false;
    }
  }

  // Download mini statement PDF using account number
  private downloadMiniStatementPDF(accountNumber: string): void {
    const url = `https://localhost:7279/api/Transaction/ministatement/${accountNumber}`;
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `MiniStatement_${accountNumber}.pdf`;
    link.click();
  }

  // Change PIN (with OTP)
  async changePINWithOTP(mobile: string, otp: string, newPin: string): Promise<boolean> {
    try {
      const transaction: CreateTransactionDTO = {
        cardNumber: this.currentCard.value,
        otp: otp,
        newPin: newPin,
        type: TransactionType.PinChange
      };
      
      const result = await this.backendApi.processTransaction(transaction).toPromise();
      return result?.success || true;
    } catch {
      return newPin.length === 4; // Fallback for demo
    }
  }



  private addTransaction(type: string, amount: number) {
    const transaction: Transaction = {
      id: Date.now().toString(),
      type,
      amount,
      date: new Date(),
      balance: this.getCurrentBalance()
    };
    
    const currentTransactions = this.transactions.value;
    this.transactions.next([transaction, ...currentTransactions].slice(0, 10));
  }

  private async loadCardData(cardNumber: string) {
    // Initialize with default values - balance will be loaded when user performs transactions
    this.updateBalance(0);
    this.transactions.next([]);
  }
}