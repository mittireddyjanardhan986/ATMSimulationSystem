import { Account } from './account.model';

export interface Customer {
  customerId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  mobileNumber: string;
  aadharNumber?: string;
  panNumber?: string;
  email?: string;
  aadhaarFileName?: string;
  aadhaarContentType?: string;
  aadhaarFileData?: Uint8Array;
  aadhaarUploadedAt?: Date;
  panFileName?: string;
  panContentType?: string;
  panFileData?: Uint8Array;
  panUploadedAt?: Date;
  isKycVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  accounts?: Account[];
}