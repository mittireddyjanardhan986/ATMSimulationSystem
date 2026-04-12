import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AtmService } from '../../services/atm.service';
import { GetAllATMCardDTO } from '../../models/backend.models';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-atm-main',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './atm-main.component.html',
  styleUrls: ['./atm-main.component.css']
})
export class AtmMainComponent {
  currentStep = 'card';
  showAdminLogin = false;
  loading = false;
  successMessage = '';
  errorMessage = '';
  adminLoginError = '';
  isDefaultPinFlow = false;
  cardValidationError = false;
  hasPinSet = false;
  cardValidated = false;

  cardForm: FormGroup;
  mobileForm: FormGroup;
  otpForm: FormGroup;
  adminForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private atmService: AtmService,
    private authService: AuthService
  ) {
    this.cardForm = this.fb.group({
      cardNumber: ['', [Validators.required, this.cardNumberValidator]]
    });

    this.mobileForm = this.fb.group({
      mobile: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]]
    });

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6), Validators.pattern(/^\d{6}$/)]],
      newPin: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(4), Validators.pattern(/^\d{4}$/)]],
      confirmPin: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(4), Validators.pattern(/^\d{4}$/)]]
    }, { validators: AtmMainComponent.pinMatchValidator });

    this.adminForm = this.fb.group({
      email: ['', [Validators.required, Validators.email,Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)]],
      password: ['', [Validators.required, Validators.minLength(1)]]
    });
  }

  formatCardNumber(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    // Limit to 16 digits
    if (value.length > 16) {
      value = value.substring(0, 16);
      console.log(value);
    }
    // Add spaces every 4 digits
    const formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    event.target.value = formattedValue;
    this.cardForm.get('cardNumber')?.setValue(formattedValue, { emitEvent: false });
    if (this.cardValidationError) {
      this.cardValidationError = false;
    }
  }

  // Static PIN match validator
  static pinMatchValidator(group: AbstractControl): ValidationErrors | null {
    const newPin = group.get('newPin')?.value;
    const confirmPin = group.get('confirmPin')?.value;
    return newPin === confirmPin ? null : { pinMismatch: true };
  }

  // Input formatters for digits only
  formatOTP(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length > 6) {
      value = value.substring(0, 6);
    }
    event.target.value = value;
    this.otpForm.get('otp')?.setValue(value, { emitEvent: false });
  }

  formatPIN(event: any, fieldName: string) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length > 4) {
      value = value.substring(0, 4);
    }
    event.target.value = value;
    this.otpForm.get(fieldName)?.setValue(value, { emitEvent: false });
  }

  async onCardSubmit() {
    if (this.cardForm.invalid) {
      this.cardForm.markAllAsTouched();
      const formData = this.cardForm.value;
      console.log(formData.cardNumber);
      return;
    }
    
    const cardNumber = this.cardForm.value.cardNumber.replace(/\s/g, '');
    this.loading = true;
    this.cardValidationError = false;
    this.errorMessage = '';
    
    try {
      const cardData = await this.atmService.getCardData(cardNumber);
      
      if (cardData) {
        // Check card status first
        if (cardData.status === 1) { // CardStatus.Blocked = 1
          this.errorMessage = 'Your card is blocked. Please contact branch manager.';
          this.cardValidationError = false;
          this.hasPinSet = false;
          this.cardValidated = false;
          return;
        }
        
        // Card is valid, show PIN options
        this.cardValidated = true;
        this.hasPinSet = cardData.isDefaultPinChanged || false;
        console.log('Card data:', cardData);
        console.log('Has PIN set:', this.hasPinSet);
        
        if (this.hasPinSet) {
          // Don't auto-navigate, let user choose to continue or use forgot PIN
          this.errorMessage = '';
        } else {
          this.errorMessage = 'Please set your default PIN first before proceeding';
          this.cardValidationError = false;
        }
      } else {
        this.cardValidationError = true;
        this.errorMessage = '';
        this.hasPinSet = false;
        this.cardValidated = false;
      }
    } catch (error) {
      this.cardValidationError = true;
      this.cardValidated = false;
    } finally {
      this.loading = false;
    }
  }

  async forgotPin(event: Event) {
    event.preventDefault();
    
    if (!this.hasPinSet) {
      this.errorMessage = 'Please set your default PIN first before using forgot PIN.';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }
    
    this.loading = true;
    this.isDefaultPinFlow = false;
    this.errorMessage = '';
    
    try {
      const cardNumber = this.cardForm.value.cardNumber.replace(/\s/g, '');
      const success = await this.atmService.forgotPIN(cardNumber, '');
      this.loading = false;
      
      if (success) {
        this.currentStep = 'otp';
        this.successMessage = 'OTP sent to your registered mobile number';
        setTimeout(() => this.successMessage = '', 3000);
      } else {
        this.errorMessage = 'Failed to initiate PIN reset';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    } catch (error) {
      this.loading = false;
      this.errorMessage = 'Failed to initiate PIN reset';
      setTimeout(() => this.errorMessage = '', 3000);
    }
  }

  async setDefaultPin(event: Event) {
    event.preventDefault();
    
    if (this.hasPinSet) {
      this.errorMessage = 'Default PIN is already set. Use Forgot PIN to reset it.';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }
    
    this.loading = true;
    this.isDefaultPinFlow = true;
    this.errorMessage = '';
    
    try {
      const cardNumber = this.cardForm.value.cardNumber.replace(/\s/g, '');
      const success = await this.atmService.setDefaultPIN(cardNumber, '');
      this.loading = false;
      
      if (success) {
        this.currentStep = 'otp';
        this.successMessage = 'OTP sent to your registered mobile number';
        setTimeout(() => this.successMessage = '', 3000);
      } else {
        this.errorMessage = 'Failed to initiate PIN setup';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    } catch (error) {
      this.loading = false;
      this.errorMessage = 'Failed to initiate PIN setup';
      setTimeout(() => this.errorMessage = '', 3000);
    }
  }

  resetPin() {
    // Create a dummy event for internal calls
    const dummyEvent = new Event('click');
    this.forgotPin(dummyEvent);
  }

  async onMobileSubmit() {
    // This method is no longer used - PIN flows go directly to OTP
  }

  async onOtpSubmit() {
    if (this.otpForm.valid) {
      this.loading = true;
      const { otp, newPin } = this.otpForm.value;
      const cardNumber = this.cardForm.value.cardNumber.replace(/\s/g, '');
      
      let pinUpdated;
      
      if (this.isDefaultPinFlow) {
        pinUpdated = await this.atmService.setDefaultPIN(cardNumber, newPin, otp);
      } else {
        pinUpdated = await this.atmService.forgotPIN(cardNumber, newPin, otp);
      }
      
      this.loading = false;
      
      if (pinUpdated) {
        if (this.isDefaultPinFlow) {
          this.successMessage = 'Default PIN set successfully!';
        } else {
          this.successMessage = 'PIN reset successfully!';
        }
        setTimeout(() => {
          this.atmService.setCurrentCard(cardNumber);
          this.router.navigate(['/language']);
        }, 2000);
      } else {
        this.errorMessage = 'Invalid OTP. Please try again.';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    }
  }

  async onAdminLogin() {
    if (this.adminForm.invalid) {
      this.adminForm.markAllAsTouched();
      return;
    }
    
    this.loading = true;
    this.adminLoginError = '';
    
    try {
      const credentials = {
        email: this.adminForm.value.email,
        password: this.adminForm.value.password
      };
      
      await this.authService.login(credentials).toPromise();
      this.showAdminLogin = false;
      this.router.navigate(['/admin']);
    } catch (error) {
      this.adminLoginError = 'Login Failed';
      setTimeout(() => this.adminLoginError = '', 8000);
    } finally {
      this.loading = false;
    }
  }

  proceedToLanguage() {
    const cardNumber = this.cardForm.value.cardNumber.replace(/\s/g, '');
    this.atmService.setCurrentCard(cardNumber);
    this.router.navigate(['/language']);
  }

  openAdminLogin(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    
    this.showAdminLogin = true;
    this.adminForm.reset();
    this.adminLoginError = '';
  }

  exit() {
    this.currentStep = 'card';
    this.cardForm.reset();
    this.mobileForm.reset();
    this.otpForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
    this.hasPinSet = false;
    this.cardValidated = false;
  }
  cardNumberValidator(control: any) {
  if (!control.value) return null; // allow required validator to handle empty

  const raw = control.value.replace(/\s/g, '');

  return raw.length === 16 ? null : { invalidCard: true };
}

}