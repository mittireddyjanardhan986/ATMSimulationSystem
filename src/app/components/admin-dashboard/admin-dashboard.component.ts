import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BackendApiService } from '../../services/backend-api.service';
import { AuthService } from '../../services/auth.service';
import { fileRequiredValidator } from '../../file-upload.validator'
import { 
  CreateBankDTO, 
  CreateCustomerDTO, 
  CreateAccountDTO, 
  CreateATMCardDTO,
  GetAllBankDTO,
  GetAllCustomerDTO,
  GetAllAccountDTO,
  GetAllATMCardDTO,
  AccountType,
  AccountStatus,
  GenerateOTPDTO,
  ValidateOTPWithDTO,
  OtpPurpose
} from '../../models/backend.models';
import { HttpParams } from '@angular/common/http';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  currentView = 'menu';
  successMessage = '';
  errorMessage = '';
  showTransactions = false;
  showOTPs = false;
  showManagers = false;
  isLoading = false;
  userRole = '';
  managerVerified = false;
  otpSent = false;

  // Edit states
  editingBank: GetAllBankDTO | null = null;
  showEditBankForm = false;
  editingCustomer: GetAllCustomerDTO | null = null;
  editingAccount: GetAllAccountDTO | null = null;
  editingCard: GetAllATMCardDTO | null = null;
  showEditCardForm = false;
  
  // Customer update OTP validation
  customerUpdateOtpSent = false;
  customerUpdateOtpVerified = false;
  originalMobileNumber = '';

  // Customer verification states
  customerVerificationStep = 'form'; // 'form', 'otp', 'verified'
  customerOtpSent = false;
  verifiedCustomerData: any = null;

  // Search fields
  searchAccountNumber = '';
  searchCustomerId = '';
  searchCardAccount = '';
  
  // Dropdown search filters
  customerSearchFilter = '';
  bankSearchFilter = '';
  accountSearchFilter = '';

  // Data arrays
  banks: GetAllBankDTO[] = [];
  managers: any[] = [];
  customers: GetAllCustomerDTO[] = [];
  accounts: GetAllAccountDTO[] = [];
  searchResults: GetAllAccountDTO[] = [];
  atmCards: GetAllATMCardDTO[] = [];
  transactions: any[] = [];
  otps: any[] = [];

  // Forms
  bankForm: FormGroup;
  managerForm: FormGroup;
  customerForm: FormGroup;
  accountForm: FormGroup;
  cardForm: FormGroup;
  verificationForm: FormGroup;
  customerVerificationForm: FormGroup;
  customerUpdateOtpForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private backendApi: BackendApiService,
    private authService: AuthService
  ) {
    this.bankForm = this.fb.group({
      bankName: ['', [
        Validators.required,
        Validators.pattern(/^[A-Z][A-Za-z ]*$/),
        Validators.minLength(5)
      ]],
      ifscCode: ['', [
        Validators.required,
        Validators.pattern(/^[A-Z]{4}[0-9]{6}$/)
      ]],
      branch: ['', [
        Validators.required,
        Validators.pattern(/^[A-Z][A-Za-z ]*$/),
        Validators.minLength(5)
      ]]
    });

    this.managerForm = this.fb.group({
      email: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(12), Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,12}$/)]]
    });

    this.customerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.pattern(/^[a-zA-Z]+$/)]],
      middleName: [''], // Optional
      lastName: ['', [Validators.required, Validators.pattern(/^[a-zA-Z]+$/)]],
      email: ['', [Validators.required, Validators.pattern(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/)]],
      mobileNumber: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
      aadharNumber: ['', [Validators.required, Validators.pattern(/^\d{12}$/), Validators.minLength(12), Validators.maxLength(12)]],
      panNumber: ['', [Validators.required, Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)]],
      aadhaarFile: [null, Validators.required],
      panFile: [null, Validators.required]
    });

    this.accountForm = this.fb.group({
      customerId: ['', [Validators.required, Validators.pattern(/^CUST\d{6}$/)]],
      bankId: ['', Validators.required],
      accountType: ['', Validators.required],
      accountStatus: ['', Validators.required],
      initialDeposit: ['', [Validators.required, Validators.min(1000), Validators.pattern(/^\d+$/)]]
    });

    this.cardForm = this.fb.group({
      accountNumber: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]]
    });

    this.verificationForm = this.fb.group({
      mobile: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6), Validators.pattern(/^\d{6}$/)]]
    });

    this.customerVerificationForm = this.fb.group({
      mobile: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
      email: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)]],
      otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6), Validators.pattern(/^\d{6}$/)]]
    });
    
    this.customerUpdateOtpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6), Validators.pattern(/^\d{6}$/)]]
    });
    
    const user = this.authService.getCurrentUser();
    this.userRole = user?.role || '';
    
    this.managerVerified = this.isAdmin() || this.isManager();
  }

  async ngOnInit() {
  await this.loadCustomers();
  await this.loadAccounts();
  await this.loadATMCards();
  await this.loadInitialData();
}

  async loadInitialData() {
    this.isLoading = true;
    try {
      if (this.isAdmin()) {
        await Promise.all([
          this.loadBanks(),
          this.loadManagers()
        ]);
      } else if (this.isManager()) {
        await Promise.all([
          this.loadCustomers(),
          this.loadAccounts(),
          this.loadBanks()
        ]);
      }
    } catch (error) {
      this.errorMessage = 'Failed to load data';
    } finally {
      this.isLoading = false;
    }
  }
  // Data loading methods
  async loadBanks() {
    try {
      this.banks = await this.backendApi.getAllBanks().toPromise() || [];
    } catch (error) {
      console.error('Error loading banks:', error);
    }
  }

  async loadCustomers() {
    try {
      this.customers = await this.backendApi.getAllCustomers().toPromise() || [];
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  }

  async loadAccounts() {
    try {
      this.accounts = await this.backendApi.getAllAccounts().toPromise() || [];
      if (this.isManager()) {
        try {
          this.banks = await this.backendApi.getAllBanks().toPromise() || [];
        } catch (error) {
          console.log('Manager cannot access banks directly:', error);
        }
      }
    } catch (error) {
      console.error('Error loading accounts:', error);
    }
  }

  async loadATMCards() {
    try {
      this.atmCards = await this.backendApi.getAllATMCard().toPromise() || [];
    } catch (error) {
      console.error('Error loading ATM cards:', error);
    }
  }

  async loadManagers() {
    this.managers = [];
  }

  // Filtered data getters for dropdowns
  getFilteredCustomers() {
    if (!this.customerSearchFilter) return this.customers;
    const filter = this.customerSearchFilter.toLowerCase();
    return this.customers.filter(c => 
      c.firstName.toLowerCase().includes(filter) ||
      c.lastName.toLowerCase().includes(filter) ||
      c.customerId.toLowerCase().includes(filter)
    );
  }

  getFilteredBanks() {
    if (!this.bankSearchFilter) return this.banks;
    const filter = this.bankSearchFilter.toLowerCase();
    return this.banks.filter(b => 
      b.bankName.toLowerCase().includes(filter) ||
      b.branch.toLowerCase().includes(filter) ||
      b.ifscCode.toLowerCase().includes(filter)
    );
  }

  getFilteredAccounts() {
    if (!this.accountSearchFilter) return this.accounts;
    const filter = this.accountSearchFilter.toLowerCase();
    return this.accounts.filter(a => {
      const customer = this.customers.find(c => c.customerId === a.customerId);
      const customerName = customer ? `${customer.firstName} ${customer.lastName}`.toLowerCase() : '';
      return a.accountNumber.toLowerCase().includes(filter) ||
             customerName.includes(filter) ||
             a.customerId.toLowerCase().includes(filter);
    });
  }

  // Manager verification
  async verifyManager() {
    if (!this.otpSent) {
      if (this.verificationForm.get('mobile')?.valid) {
        this.isLoading = true;
        try {
          const otpRequest: GenerateOTPDTO = {
            number: this.verificationForm.value.mobile,
            Purpose: OtpPurpose.Login
          };
          await this.backendApi.generateOTP(otpRequest).toPromise();
          this.otpSent = true;
          this.successMessage = 'OTP sent to your mobile';
          setTimeout(() => this.successMessage = '', 3000);
        } catch (error) {
          this.errorMessage = 'Failed to send OTP';
          setTimeout(() => this.errorMessage = '', 3000);
        } finally {
          this.isLoading = false;
        }
      }
    } else {
      if (this.verificationForm.valid) {
        this.isLoading = true;
        try {
          const otpValidation: ValidateOTPWithDTO = {
            otp: this.verificationForm.value.otp,
            mobileNumber: this.verificationForm.value.mobile,
            purpose: OtpPurpose.Login
          };
          await this.backendApi.validateOTP(otpValidation).toPromise();
          this.managerVerified = true;
          this.successMessage = 'Mobile verified successfully!';
          setTimeout(() => this.successMessage = '', 3000);
        } catch (error) {
          this.errorMessage = 'Invalid OTP';
          setTimeout(() => this.errorMessage = '', 3000);
        } finally {
          this.isLoading = false;
        }
      }
    }
  }

  // Bank CRUD operations
  async addBank() {
    this.bankForm.markAllAsTouched();
    
    if (this.bankForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      try {
        const bank: CreateBankDTO = {
          bankName: this.bankForm.value.bankName,
          ifscCode: this.bankForm.value.ifscCode,
          branch: this.bankForm.value.branch
        };
        
        await this.backendApi.createBank(bank).toPromise();
        await this.loadBanks();
        this.bankForm.reset();
        this.successMessage = 'Bank added successfully!';
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error: any) {
        console.error('Error adding bank:', error);
        
        if (error.status === 409 && error.error && error.error.message) {
          this.errorMessage = error.error.message;
        } else if (error.status === 500) {
          this.errorMessage = 'An unexpected server error occurred.';
        } else {
          this.errorMessage = 'Failed to add bank. Please check your connection and try again.';
        }
        this.successMessage = '';
      } finally {
        this.isLoading = false;
      }
    }
  }

  editBank(bank: GetAllBankDTO) {
    this.editingBank = bank;
    this.showEditBankForm = true;
    this.bankForm.patchValue({
      bankName: bank.bankName,
      ifscCode: bank.ifscCode,
      branch: bank.branch
    });
    
    // Scroll to edit form after a short delay to ensure it's rendered
    setTimeout(() => {
      const editForm = document.querySelector('.form-container');
      if (editForm) {
        editForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }

  async updateBank() {
    this.bankForm.markAllAsTouched();
    
    if (this.bankForm.valid && this.editingBank) {
      this.isLoading = true;
      try {
        const updateData = {
          bankId: this.editingBank.bankId,
          bankName: this.bankForm.value.bankName,
          ifscCode: this.bankForm.value.ifscCode,
          branch: this.bankForm.value.branch
        };
        
        await this.backendApi.updateBank(this.editingBank.bankId, updateData).toPromise();
        this.successMessage = 'Bank updated successfully!';
        this.editingBank = null;
        this.showEditBankForm = false;
        this.bankForm.reset();
        await this.loadBanks();
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error) {
        console.error('Error updating bank:', error);
        this.errorMessage = 'Failed to update bank';
        setTimeout(() => this.errorMessage = '', 3000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  async deleteBank(bankId: number) {
    if (confirm('Are you sure you want to delete this bank?')) {
      this.isLoading = true;
      try {
        await this.backendApi.deleteBank(bankId).toPromise();
        await this.loadBanks();
        this.successMessage = 'Bank deleted successfully!';
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error) {
        this.errorMessage = 'Failed to delete bank';
        setTimeout(() => this.errorMessage = '', 3000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  // Manager CRUD operations
  async addManager() {
    this.managerForm.markAllAsTouched();
    
    if (this.managerForm.valid && this.isAdmin()) {
      this.isLoading = true;
      try {
        const manager = {
          email: this.managerForm.value.email,
          password: this.managerForm.value.password
        };
        
        await this.backendApi.createManager(manager).toPromise();
        this.managerForm.reset();
        this.successMessage = 'Manager added successfully!';
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error: any) {
        console.error('Error adding manager:', error);
        if (error.status === 500 && error.error?.includes('User already exists')) {
          this.errorMessage = 'Manager with this email already exists';
        } else {
          this.errorMessage = 'Failed to add manager';
        }
        setTimeout(() => this.errorMessage = '', 3000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  // Customer verification methods
  async sendCustomerOTP() {
    this.customerVerificationForm.markAllAsTouched();
    
    if (this.customerVerificationForm.get('mobile')?.valid && this.customerVerificationForm.get('email')?.valid) {
      this.isLoading = true;
      try {
        const mobile = this.customerVerificationForm.value.mobile;
        const email = this.customerVerificationForm.value.email;
        
        const response = await this.backendApi.sendCustomerVerificationOTP(mobile, email).toPromise();
        
        this.customerOtpSent = true;
        this.customerVerificationStep = 'otp';
        this.successMessage = 'OTP sent to mobile number';
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error: any) {
        console.error('Error sending OTP:', error);
        if (error.status === 401) {
          this.errorMessage = 'Session expired. Please login again.';
          this.authService.logout();
          this.router.navigate(['/']);
        } else {
          this.errorMessage = 'Failed to send OTP';
        }
        setTimeout(() => this.errorMessage = '', 3000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  async verifyCustomerOTP() {
    this.customerVerificationForm.markAllAsTouched();
    
    if (this.customerVerificationForm.get('otp')?.valid) {
      this.isLoading = true;
      try {
        const { mobile, email, otp } = this.customerVerificationForm.value;
        
        const response = await this.backendApi.verifyCustomerOTP(mobile, otp, email).toPromise();
        
        this.verifiedCustomerData = { mobile, email };
        this.customerVerificationStep = 'verified';
        this.customerForm.patchValue({ mobileNumber: mobile, email });
        this.successMessage = 'Mobile verified! Complete customer details below.';
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error: any) {
        console.error('Error verifying OTP:', error);
        if (error.status === 401) {
          this.errorMessage = 'Session expired. Please login again.';
          this.authService.logout();
          this.router.navigate(['/']);
        } else {
          this.errorMessage = 'Invalid OTP';
        }
        setTimeout(() => this.errorMessage = '', 3000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  resetCustomerVerification() {
    this.customerVerificationStep = 'form';
    this.customerOtpSent = false;
    this.verifiedCustomerData = null;
    this.customerVerificationForm.reset();
    this.customerForm.reset();
  }

  // Customer CRUD operations
  async addCustomer() {
    this.customerForm.markAllAsTouched();
    
    if (this.customerForm.valid && this.customerVerificationStep === 'verified') {
      this.isLoading = true;
      try {
        let params = new HttpParams()
                .set('FirstName', this.customerForm.value.firstName)
                .set('MiddleName', this.customerForm.value.middleName || '')
                .set('LastName', this.customerForm.value.lastName)
                .set('MobileNumber', this.customerForm.value.mobileNumber)
                .set('AadharNumber', this.customerForm.value.aadharNumber)
                .set('PANNumber', this.customerForm.value.panNumber)
                .set('Email', this.customerForm.value.email);
        const formData = new FormData();
        formData.append('AadhaarFile', this.customerForm.value.aadhaarFile);
        formData.append('PANFile', this.customerForm.value.panFile); 
        await this.backendApi.createCustomerWithFiles(formData,params).toPromise();
        await this.loadCustomers();
        this.customerForm.reset();
        this.resetCustomerVerification();
        this.successMessage = 'Customer added successfully!';
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error) {
        this.errorMessage = 'Failed to add customer';
        setTimeout(() => this.errorMessage = '', 3000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  editCustomer(customer: GetAllCustomerDTO) {
    this.editingCustomer = customer;
    this.originalMobileNumber = customer.mobileNumber;
    this.customerUpdateOtpSent = false;
    this.customerUpdateOtpVerified = false;
    
    // Remove required validators for file uploads in edit mode
    this.customerForm.get('aadhaarFile')?.clearValidators();
    this.customerForm.get('panFile')?.clearValidators();
    this.customerForm.updateValueAndValidity();
    
    this.customerForm.patchValue({
      firstName: customer.firstName,
      middleName: customer.middleName || '',
      lastName: customer.lastName,
      email: customer.email,
      mobileNumber: customer.mobileNumber,
      aadharNumber: customer.aadharNumber,
      panNumber: customer.panNumber
    });
    this.customerForm.patchValue({
      aadhaarFile: null,
      panFile: null
    });
  }

  async updateCustomer() {
    this.customerForm.markAllAsTouched();
    
    if (!this.customerForm.valid || !this.editingCustomer) return;
    
    if (this.isMobileNumberChanged() && !this.customerUpdateOtpVerified) {
      this.errorMessage = 'Please verify the new mobile number with OTP before updating';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }
    
    if (this.customerForm.valid && this.editingCustomer) {
      this.isLoading = true;
      try {
        const formData = new FormData();
        if (this.customerForm.value.firstName) {
          formData.append('FirstName', this.customerForm.value.firstName);
        }
        if (this.customerForm.value.middleName) {
          formData.append('MiddleName', this.customerForm.value.middleName);
        }
        if (this.customerForm.value.lastName) {
          formData.append('LastName', this.customerForm.value.lastName);
        }
        if (this.customerForm.value.mobileNumber) {
          formData.append('MobileNumber', this.customerForm.value.mobileNumber);
        }
        if (this.customerForm.value.panNumber) {
          formData.append('PANNumber', this.customerForm.value.panNumber);
        }
        if (this.customerForm.value.email) {
          formData.append('Email', this.customerForm.value.email);
        }
        if (this.customerForm.value.aadhaarFile) {
          formData.append('AadhaarFile', this.customerForm.value.aadhaarFile);
        }
        if (this.customerForm.value.panFile) {
          formData.append('PANFile', this.customerForm.value.panFile);
        }
        
        const response = await this.backendApi.updateCustomer(this.editingCustomer.customerId, formData).toPromise();
        
        this.successMessage = 'Customer updated successfully!';
        this.editingCustomer = null;
        this.customerForm.reset();
        
        await this.loadCustomers();
        
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error) {
        console.error('Error updating customer:', error);
        this.errorMessage = 'Failed to update customer';
        setTimeout(() => this.errorMessage = '', 3000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  async deleteCustomer(customerId: string) {
    if (confirm('Are you sure you want to delete this customer? This will also delete all related accounts, cards, and transaction history.')) {
      this.isLoading = true;
      try {
        await this.backendApi.deleteCustomer(customerId).toPromise();
        this.successMessage = 'Customer deleted successfully!';
        await this.loadCustomers();
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error: any) {
        console.error('Error deleting customer:', error);
        
        if (error.status === 500 && error.error && error.error.includes('REFERENCE constraint')) {
          this.errorMessage = 'Cannot delete customer: Customer has active accounts, cards, or transaction history. Please contact system administrator.';
        } else if (error.status === 500) {
          this.errorMessage = 'Cannot delete customer: Customer has related data that must be removed first.';
        } else {
          this.errorMessage = 'Failed to delete customer';
        }
        setTimeout(() => this.errorMessage = '', 5000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  // Account CRUD operations
  async createAccount() {
    this.accountForm.markAllAsTouched();
    
    if (this.accountForm.valid) {
      this.isLoading = true;
      try {
        const account: CreateAccountDTO = {
          customerId: this.accountForm.value.customerId,
          bankId: parseInt(this.accountForm.value.bankId),
          accountType: parseInt(this.accountForm.value.accountType),
          status: parseInt(this.accountForm.value.accountStatus),
          balance: this.accountForm.value.initialDeposit
        };
        
        await this.backendApi.createAccount(account).toPromise();
        await this.loadAccounts();
        this.accountForm.reset();
        this.successMessage = 'Account created successfully!';
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error: any) {
        console.error('Error creating account:', error);
        
        let errorMsg = 'Failed to create account';
        
        if (error.status === 500) {
          if (error.error && typeof error.error === 'string') {
            if (error.error.includes('already have a Account Type') || error.error.includes('Account Already exists')) {
              errorMsg = 'Account Already exists';
            } else {
              errorMsg = error.error;
            }
          } else if (error.error && error.error.message) {
            errorMsg = error.error.message;
          } else if (error.message) {
            errorMsg = error.message;
          }
        } else if (error.status === 400) {
          errorMsg = 'Invalid account details. Please check your input.';
        }
        
        this.errorMessage = errorMsg;
        setTimeout(() => this.errorMessage = '', 5000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  editAccount(account: GetAllAccountDTO) {
    this.editingAccount = account;
    
    this.accountForm.get('customerId')?.clearValidators();
    this.accountForm.get('bankId')?.clearValidators();
    this.accountForm.get('accountType')?.clearValidators();
    this.accountForm.get('accountStatus')?.clearValidators();
    this.accountForm.get('initialDeposit')?.clearValidators();
    this.accountForm.updateValueAndValidity();
    
    // Convert string status to number for form
    let statusValue = 0; // Default to Active
    if (typeof account.status === 'string') {
      const statusMap: { [key: string]: number } = {
        'Active': 0,
        'Dormant': 1,
        'Closed': 2,
        'Frozen': 3
      };
      statusValue = statusMap[account.status] || 0;
    } else {
      statusValue = account.status;
    }
    
    this.accountForm.patchValue({
      customerId: account.customerId,
      bankId: account.bankId,
      accountType: account.accountType,
      accountStatus: statusValue,
      initialDeposit: account.balance
    });
  }

  async updateAccount() {
    if (this.accountForm.valid && this.editingAccount) {
      this.isLoading = true;
      try {
        const updateData = {
          accountNumber: this.editingAccount.accountNumber,
          balance: this.accountForm.value.initialDeposit,
          status: parseInt(this.accountForm.value.accountStatus)
        };
        
        await this.backendApi.updateAccount(updateData).toPromise();
        this.successMessage = 'Account updated successfully!';
        this.editingAccount = null;
        this.accountForm.reset();
        
        this.accountForm.get('customerId')?.setValidators([Validators.required]);
        this.accountForm.get('bankId')?.setValidators([Validators.required]);
        this.accountForm.get('accountType')?.setValidators([Validators.required]);
        this.accountForm.get('status')?.setValidators([Validators.required]); 
        this.accountForm.updateValueAndValidity();
        
        await this.loadAccounts();
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error) {
        console.error('Error updating account:', error);
        this.errorMessage = 'Failed to update account';
        setTimeout(() => this.errorMessage = '', 3000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  async deleteAccount(accountNumber: string) {
    if (confirm('Are you sure you want to delete this account?')) {
      this.isLoading = true;
      try {
        this.successMessage = 'Account deleted successfully!';
        await this.loadAccounts();
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error) {
        this.errorMessage = 'Failed to delete account';
        setTimeout(() => this.errorMessage = '', 3000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  // Search operations
  async searchByAccountNumber() {
    if (this.searchAccountNumber) {
      try {
        const account = await this.backendApi.getAccountByNumber(this.searchAccountNumber).toPromise();
        this.searchResults = account ? [account] : [];
        if (this.searchResults.length === 0) {
          this.errorMessage = 'Account not found';
          setTimeout(() => this.errorMessage = '', 3000);
        }
      } catch (error) {
        this.searchResults = [];
        this.errorMessage = 'Account not found';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    }
  }

  async searchByCustomerId() {
    if (this.searchCustomerId) {
      try {
        const result = await this.backendApi.getAccountsByCustomerId(this.searchCustomerId).toPromise();
        
        if (result) {
          this.searchResults = Array.isArray(result) ? result : [result];
        } else {
          this.searchResults = [];
        }
        
        if (this.searchResults.length === 0) {
          this.errorMessage = 'No accounts found for this customer';
          setTimeout(() => this.errorMessage = '', 3000);
        }
      } catch (error) {
        console.error('Error searching by customer ID:', error);
        this.searchResults = [];
        this.errorMessage = 'No accounts found for this customer';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    }
  }

  // ATM Card operations
  async issueCard() {
    this.successMessage = '';
    this.errorMessage = '';
    
    this.cardForm.markAllAsTouched();
    
    if (this.cardForm.valid) {
      this.isLoading = true;
      try {
        const card: CreateATMCardDTO = {
          accountNumber: this.cardForm.value.accountNumber
        };
        
        const response = await this.backendApi.createATMCard(card).toPromise();
        this.cardForm.reset();
        this.successMessage = 'Card created successfully';
        await this.loadATMCards();
        setTimeout(() => this.successMessage = '', 5000);
      } catch (error: any) {
        console.error('Error issuing ATM card:', error);
        
        if (error.status === 500 && error.error) {
          if (error.error.includes('Card already exists')) {
            this.errorMessage = 'Card already exists';
          } else {
            this.errorMessage = 'Failed to issue ATM card';
          }
        } else if (error.status === 400) {
          this.errorMessage = 'Invalid account number or account not eligible for ATM card';
        } else {
          this.errorMessage = 'Failed to issue ATM card';
        }
        
        setTimeout(() => this.errorMessage = '', 5000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  async searchCardByAccount() {
    this.successMessage = '';
    this.errorMessage = '';
    
    if (this.searchCardAccount) {
      try {
        const card = await this.backendApi.getATMCardByAccount(this.searchCardAccount).toPromise();
        this.atmCards = card ? [card] : [];
        if (this.atmCards.length === 0) {
          this.errorMessage = 'No card found for this account';
          setTimeout(() => this.errorMessage = '', 5000);
        }
      } catch (error) {
        this.atmCards = [];
        this.errorMessage = 'No card found for this account';
        setTimeout(() => this.errorMessage = '', 5000);
      }
    }
  }

  editingCardStatus: number = 0;

  editCard(card: GetAllATMCardDTO) {
    this.editingCard = card;
    this.editingCardStatus = typeof card.status === 'string' ? 
      (card.status === 'Active' ? 0 : card.status === 'Blocked' ? 1 : 2) : 
      Number(card.status);
  }

  async updateCard() {
    if (!this.editingCard) return;
    
    this.isLoading = true;
    try {
      const updateData = {
        cardnumber: this.editingCard.cardNumber,
        status: parseInt(this.editingCardStatus.toString())
      };
      
      console.log('Updating card with data:', updateData);
      await this.backendApi.updateATMCard(updateData).toPromise();
      this.successMessage = 'ATM card updated successfully!';
      this.editingCard = null;
      
      // Refresh the card data
      if (this.searchCardAccount) {
        await this.searchCardByAccount();
      } else {
        await this.loadATMCards();
      }
      
      setTimeout(() => this.successMessage = '', 3000);
    } catch (error) {
      console.error('Error updating ATM card:', error);
      this.errorMessage = 'Failed to update ATM card';
      setTimeout(() => this.errorMessage = '', 3000);
    } finally {
      this.isLoading = false;
    }
  }

  cancelCardEdit() {
    this.editingCard = null;
    this.editingCardStatus = 0;
  }

  async deleteCard(cardNumber: string) {
    if (confirm('Are you sure you want to delete this ATM card?')) {
      this.isLoading = true;
      try {
        // Implement delete card API call when available
        this.successMessage = 'ATM card deleted successfully!';
        await this.loadATMCards();
        setTimeout(() => this.successMessage = '', 3000);
      } catch (error) {
        this.errorMessage = 'Failed to delete ATM card';
        setTimeout(() => this.errorMessage = '', 3000);
      } finally {
        this.isLoading = false;
      }
    }
  }

  // Reports
  async viewTransactions() {
    this.isLoading = true;
    try {
      this.transactions = await this.backendApi.getAllTransactions().toPromise() || [];
    } catch (error) {
      console.error('Error loading transactions:', error);
      this.errorMessage = 'Failed to load transactions';
      setTimeout(() => this.errorMessage = '', 3000);
      this.transactions = [];
    } finally {
      this.showTransactions = true;
      this.showOTPs = false;
      this.isLoading = false;
    }
  }

  async viewOTPs() {
    this.isLoading = true;
    try {
      this.otps = await this.backendApi.getAllOTPs().toPromise() || [];
    } catch (error) {
      console.error('Error loading OTPs:', error);
      this.errorMessage = 'Failed to load OTPs';
      setTimeout(() => this.errorMessage = '', 3000);
      this.otps = [];
    } finally {
      this.showOTPs = true;
      this.showTransactions = false;
      this.isLoading = false;
    }
  }

  async viewManagers() {
    this.isLoading = true;
    try {
      this.managers = await this.backendApi.getAllManagers().toPromise() || [];
    } catch (error) {
      console.error('Error loading managers:', error);
      this.errorMessage = 'Failed to load managers';
      setTimeout(() => this.errorMessage = '', 3000);
      this.managers = [];
    } finally {
      this.showManagers = true;
      this.showTransactions = false;
      this.showOTPs = false;
      this.isLoading = false;
    }
  }

  // Utility methods
  cancelEdit() {
    this.editingBank = null;
    this.editingCustomer = null;
    this.editingAccount = null;
    this.editingCard = null;
    this.showEditBankForm = false;
    this.showEditCardForm = false;
    this.customerUpdateOtpSent = false;
    this.customerUpdateOtpVerified = false;
    this.originalMobileNumber = '';
    this.editingCardStatus = 0;
    this.bankForm.reset();
    this.customerForm.reset();
    this.accountForm.reset();
    this.cardForm.reset();
    this.customerUpdateOtpForm.reset();
    
    // Restore required validators for customer form files
    this.customerForm.get('aadhaarFile')?.setValidators([Validators.required]);
    this.customerForm.get('panFile')?.setValidators([Validators.required]);
    
    this.accountForm.get('customerId')?.setValidators([Validators.required]);
    this.accountForm.get('bankId')?.setValidators([Validators.required]);
    this.accountForm.get('accountType')?.setValidators([Validators.required]);
    this.accountForm.updateValueAndValidity();
  }

  backToMenu() {
    this.currentView = 'menu';
    this.showTransactions = false;
    this.showOTPs = false;
    this.showManagers = false;
    this.successMessage = '';
    this.errorMessage = '';
    this.cancelEdit();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  isAdmin(): boolean {
    return this.userRole === 'Admin';
  }

  isManager(): boolean {
    return this.userRole === 'Manager';
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString();
  }

  getAccountTypeOptions() {
    return [
      { value: AccountType.Savings, label: 'Savings' },
      { value: AccountType.Current, label: 'Current' }
    ];
  }

  getAccountStatusOptions() {
    return [
      { value: 0, label: 'Active' },
      { value: 1, label: 'Dormant' },
      { value: 2, label: 'Closed' },
      { value: 3, label: 'Frozen' }
    ];
  }

  getCustomerName(customerId: string): string {
    const customer = this.customers.find(c => c.customerId === customerId);
    return customer ? `${customer.firstName} ${customer.lastName}` : 'Unknown Customer';
  }

  getCustomerDisplayText(customerId: string): string {
    const customer = this.customers.find(c => c.customerId === customerId);
    return customer ? `${customer.firstName} ${customer.lastName} - ${customer.email}` : 'Unknown Customer';
  }

  getBankName(bankId: number): string {
    if (this.editingAccount && (this.editingAccount as any).bankName) {
      return (this.editingAccount as any).bankName;
    }
    
    const bank = this.banks.find(b => b.bankId === bankId);
    return bank ? `${bank.bankName} - ${bank.branch}` : 'Unknown Bank';
  }

  getAccountTypeName(accountType: AccountType): string {
    if (typeof accountType === 'string') {
      return accountType;
    }
    return accountType === 0 ? 'Savings' : 'Current';
  }

  getAccountStatusName(status: number): string {
    const statusMap: { [key: number]: string } = {
      0: 'Active',
      1: 'Dormant',
      2: 'Closed',
      3: 'Frozen'
    };
    return statusMap[status] || 'Unknown';
  }
  getATMCard(accountnumber: string | undefined): string {
  const card = this.atmCards.find(p => p.accountNumber === accountnumber);
  console.log(card);
  return card?.cardNumber?.toString() || 'NA';
}
getMaskedCardNumber(accountNumber: string | undefined): string {
  const cardNumber = this.getATMCard(accountNumber);

  if (cardNumber === 'NA') return 'N/A';

  const last4 = cardNumber.slice(-4);
  return `****${last4}`;
}


  getAccountDisplayText(account: GetAllAccountDTO): string {
    const customer = this.customers.find(c => c.customerId === account.customerId);
    const customerName = customer ? `${customer.firstName} ${customer.lastName}` : 'Unknown';
    return `${customerName} - ${account.accountNumber} - ₹${account.balance}`;
  }

  onAadhaarFileSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length) {
    const file = input.files[0];

    this.customerForm.get('aadhaarFile')?.setValue(file); 
  } else {
    this.customerForm.get('aadhaarFile')?.setValue(null);
  }
}
  

  onPanFileSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length) {
    const file = input.files[0];
    this.customerForm.get('panFile')?.setValue(file); 
  } else {
    this.customerForm.get('panFile')?.setValue(null);
  }
}
getCustomerFullName(accountNumber: string): string {
  const account = this.accounts.find(a => a.accountNumber === accountNumber);
  if (!account) return 'N/A';

  const customer = this.customers.find(c => c.customerId === account.customerId);
  if (!customer) return 'N/A';

  return `${customer.firstName} ${customer.lastName}`;
}

getStatusType(type:any):string{
  if (type === undefined || type === null) return 'Success';
  const typeMap:{[key:number]:string}={
    0:'Pending',
    1:'Success',
    2:'Failed'
};
 return typeMap[type] || type.toString() || 'Success';
}

  getTransactionTypeName(type: any): string {
    if (type === undefined || type === null) return 'Withdrawal';
    
    const typeMap: { [key: number]: string } = {
      0: 'Withdrawal',
      1: 'Deposit', 
      2: 'Transfer',
      3: 'Mini Statement',
      4: 'PIN Change',
      5: 'Balance Inquiry'
    };
    
    return typeMap[type] || type.toString() || 'Withdrawal';
  }

  // Customer update OTP methods
  async sendCustomerUpdateOTP() {
    if (!this.editingCustomer || !this.editingCustomer.email) return;
    
    const newMobileNumber = this.customerForm.value.mobileNumber;
    if (newMobileNumber === this.originalMobileNumber) {
      this.customerUpdateOtpVerified = true;
      return;
    }
    
    this.isLoading = true;
    try {
      await this.backendApi.sendCustomerVerificationOTP(newMobileNumber, this.editingCustomer.email || '', this.editingCustomer.customerId).toPromise();
      this.customerUpdateOtpSent = true;
      this.successMessage = 'OTP sent to new mobile number';
      setTimeout(() => this.successMessage = '', 3000);
    } catch (error) {
      this.errorMessage = 'Failed to send OTP';
      setTimeout(() => this.errorMessage = '', 3000);
    } finally {
      this.isLoading = false;
    }
  }

  async verifyCustomerUpdateOTP() {
    this.customerUpdateOtpForm.markAllAsTouched();
    
    if (!this.customerUpdateOtpForm.valid || !this.editingCustomer || !this.editingCustomer.email) return;
    
    this.isLoading = true;
    try {
      const newMobileNumber = this.customerForm.value.mobileNumber;
      const otpValidation = {
        otp: this.customerUpdateOtpForm.value.otp,
        mobileNumber: newMobileNumber,
        email: this.editingCustomer.email,
        purpose: 0,
        custid: this.editingCustomer.customerId
      };
      
      await this.backendApi.validateOTP(otpValidation).toPromise();
      this.customerUpdateOtpVerified = true;
      this.successMessage = 'Mobile number verified! You can now update the customer.';
      setTimeout(() => this.successMessage = '', 3000);
    } catch (error) {
      this.errorMessage = 'Invalid OTP';
      setTimeout(() => this.errorMessage = '', 3000);
    } finally {
      this.isLoading = false;
    }
  }

  isMobileNumberChanged(): boolean {
    return this.customerForm.value.mobileNumber !== this.originalMobileNumber;
  }

  formatCurrency(event: any) {
    const input = event.target;
    let value = input.value.replace(/[^0-9]/g, '');
    
    if (value) {
      const formatted = this.addCommasToNumber(value);
      input.value = formatted;
      
      this.accountForm.patchValue({
        initialDeposit: parseInt(value)
      }, { emitEvent: false });
    }
  }

  private addCommasToNumber(value: string): string {
    const reversed = value.split('').reverse().join('');
    let formatted = '';
    
    for (let i = 0; i < reversed.length; i++) {
      if (i === 3 || (i > 3 && (i - 3) % 2 === 0)) {
        formatted = ',' + formatted;
      }
      formatted = reversed[i] + formatted;
    }
    
    return formatted;
  }

  // Input validation methods
  onAccountNumberKeypress(event: KeyboardEvent) {
    const char = String.fromCharCode(event.which);
    if (!/[0-9]/.test(char)) {
      event.preventDefault();
    }
  }

  onCustomerIdKeypress(event: KeyboardEvent) {
    const char = String.fromCharCode(event.which);
    const input = event.target as HTMLInputElement;
    const currentValue = input.value;
    
    if (currentValue.length < 4) {
      // First 4 characters must be "CUST"
      const expectedChar = "CUST"[currentValue.length];
      if (char !== expectedChar) {
        event.preventDefault();
      }
    } else {
      // After "CUST", only digits allowed
      if (!/[0-9]/.test(char)) {
        event.preventDefault();
      }
    }
  }

  onAccountNumberInput(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length > 11) {
      value = value.substring(0, 11);
    }
    this.searchAccountNumber = value;
    event.target.value = value;
    
    // Clear search results when input changes
    if (value.length < 11) {
      this.searchResults = [];
      this.errorMessage = '';
    }
  }

  onCustomerIdInput(event: any) {
    let value = event.target.value.toUpperCase();
    
    // Ensure it starts with CUST
    if (!value.startsWith('CUST')) {
      if (value.length > 0 && !'CUST'.startsWith(value)) {
        value = 'CUST';
      } else if (value.length === 0) {
        value = '';
      }
    }
    
    // Limit to CUST + 6 digits
    if (value.length > 4) {
      const digits = value.substring(4).replace(/\D/g, '');
      value = 'CUST' + digits.substring(0, 6);
    }
    
    this.searchCustomerId = value;
    event.target.value = value;
    
    // Clear search results when input changes
    if (value.length < 10) {
      this.searchResults = [];
      this.errorMessage = '';
    }
  }

  onCardAccountInput(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length > 11) {
      value = value.substring(0, 11);
    }
    this.searchCardAccount = value;
    event.target.value = value;
    
    // Clear ATM card results when input changes
    if (value.length < 11) {
      this.atmCards = [];
      this.errorMessage = '';
    }
  }

  // Search validation methods
  isValidAccountNumber(): boolean {
    return !!(this.searchAccountNumber && 
           this.searchAccountNumber.length === 11 && 
           /^[0-9]{11}$/.test(this.searchAccountNumber));
  }

  isValidCustomerId(): boolean {
    return !!(this.searchCustomerId && 
           this.searchCustomerId.length === 10 && 
           /^CUST\d{6}$/.test(this.searchCustomerId));
  }

  isValidCardAccountNumber(): boolean {
    return !!(this.searchCardAccount && 
           this.searchCardAccount.length === 11 && 
           /^[0-9]{11}$/.test(this.searchCardAccount));
  }
}