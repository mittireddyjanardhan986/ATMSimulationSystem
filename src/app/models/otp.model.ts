import { Customer } from './customer.model';

export enum OtpPurpose {
  Registration = 0,
  Login = 1,
  PinChange = 2,
  Transaction = 3,
  ForgotPin = 4
}

export interface OTPVerification {
  otpId: number;
  mobileNumber: string;
  otpCode: string;
  expiryTime: Date;
  isUsed: boolean;
  createdAt: Date;
  purpose: OtpPurpose;
  customerId?: string;
  customer?: Customer;
}