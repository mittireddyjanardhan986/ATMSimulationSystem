// Simple models for basic functionality
export interface User {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

export interface Customer {
  customerId: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  aadharNumber?: string;
  panNumber?: string;
  email?: string;
}

export interface Bank {
  bankId: number;
  bankName: string;
  ifscCode: string;
  branch: string;
}

export interface Account {
  accountNumber: string;
  customerId: string;
  balance: number;
  bankId: number;
}

export interface ATMCard {
  cardId: number;
  cardNumber: string;
  accountNumber: string;
  status: string;
  expiryDate?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface Transaction {
  transactionId: string;
  accountNumber: string;
  amount: number;
  type: string;
  date: Date;
  status: string;
}

export interface OTPVerification {
  otpId: number;
  mobileNumber: string;
  otpCode: string;
  purpose: string;
  createdAt: Date;
}