import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AtmService } from '../../services/atm.service';


@Component({
  selector: 'app-atm-menu',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './atm-menu.component.html',
  styleUrls: ['./atm-menu.component.css']
})
export class AtmMenuComponent implements OnInit {
  currentView = 'menu';
  loading = false;
  showBalance = false;
  showBalanceModal = false;
  showThankYou = false;
  currentBalance = 0;
  successMessage: string="";
  errorMessage: string="";
  
  // PIN change flow
  pinChangeStep = 'mobile';
  
  // PIN entry for secure transactions
  pinEntryTitle = '';
  pendingTransaction = '';
  enteredPin = '';

  amountForm: FormGroup;
  transferForm: FormGroup;
  pinForm: FormGroup;
  mobileForm: FormGroup;
  otpForm: FormGroup;
  // Add a property to store the current language
  selectedLanguage: string = 'en'; // Default to English

  // Define translation objects
  // Inside your AtmMenuComponent class
translations = {
  english: {
    title: 'ATM Services',
    subtitle: 'Select a service to continue',
    withdrawal: 'Withdrawal',
    deposit: 'Deposit',
    transfer: 'Money Transfer',
    pinChange: 'PIN Change',
    miniStatement: 'Mini Statement',
    balanceInquiry: 'Balance Inquiry',
    exit: 'Exit',
    balance: 'Balance',
    enterPin: 'Enter PIN',
    transactionTitle: 'Cash Withdrawal', // For withdrawal title
    transactionTitleDeposit: 'Cash Deposit', // For deposit title
    transactionTitleTransfer: 'Money Transfer', // For transfer title
    transactionTitlePinChange: 'Change PIN', // For PIN change title
    enterAmountLabel: 'Enter Amount (₹)', // For amount inputs
    enterAmountPlaceholder: 'Max: ₹ 99,000', // For amount input placeholder
    enterAccountLabel: 'Recipient Account Number', // For transfer account input
    enterAccountPlaceholder: 'Enter 11-digit account number', // For transfer account input placeholder
    enterOtpLabel: 'Enter OTP', // For OTP input label
    enterOtpPlaceholder: 'Enter 6-digit OTP', // For OTP input placeholder
    newPinLabel: 'New 4-digit PIN', // For new PIN label
    newPinPlaceholder: '••••', // For new PIN placeholder
    confirmPinLabel: 'Confirm 4-digit PIN', // For confirm PIN label
    confirmPinPlaceholder: '••••', // For confirm PIN placeholder
    pinMismatchError: 'PINs do not match', // For PIN mismatch error
    requiredError: ' is required', // Generic required error suffix
    minAmountError: 'Minimum: ₹100', // For amount min error
    maxAmountError: 'Maximum: ₹99,000', // For amount max error
    divisibleAmountError: 'Must be divisible by 100, 200, or 500', // For withdrawal amount divisibility
    accountLengthError: 'Account number must be exactly 11 digits', // For transfer account length error
    otpPatternError: 'OTP must be 6 digits', // For OTP pattern error
    pinPatternError: 'PIN must be exactly 4 digits', // For PIN pattern error
    continueBtn: 'Continue', // For Continue buttons
    transferBtn: 'Transfer', // For Transfer button
    changePinBtn: 'Change PIN', // For Change PIN button
    processing: 'Processing...', // For loading states
    changingPin: 'Changing PIN...', // For PIN change loading state
    availableBalance: 'Available Balance', // For balance modal
    okBtn: 'OK', // For OK button in modal
    thankYou: 'Thank You!', // For thank you screen
    thankYouText: 'Thank you for banking with us', // For thank you screen text
    redirectText: 'Redirecting to main screen...', // For redirect text
    // Error messages
    invalidPinError: 'Invalid PIN. Please try again.',
    insufficientBalanceError: 'Insufficient balance for this transaction.',
    accountNotFoundError: 'Account number not found. Please check and try again.',
    transactionFailedError: 'Transaction failed. Please try again later.',
    pinChangeFailedError: 'PIN change failed. Please check OTP and try again.',
    balanceInquiryFailedError: 'Unable to retrieve balance. Invalid PIN.',
    statementFailedError: 'Unable to generate statement. Invalid PIN.',
    // Success messages
    withdrawalSuccessMsg: 'Cash withdrawal successful!',
    depositSuccessMsg: 'Cash deposit successful!',
    transferSuccessMsg: 'Money transfer successful!',
    pinChangeSuccessMsg: 'PIN changed successfully!',
    statementSuccessMsg: 'Mini statement downloaded successfully!'
  },
  telugu: {
    title: 'ఎటిఎం సేవలు',
    subtitle: 'కొనసాగించడానికి సేవను ఎంచుకోండి',
    withdrawal: 'డబ్బు విత్‌డ్రా చేయి',
    deposit: 'డబ్బు డిపాజిట్ చేయి',
    transfer: 'డబ్బు బదిలీ చేయి',
    pinChange: 'పిన్ మార్చుకోండి',
    miniStatement: 'మైని స్టేట్‌మెంట్',
    balanceInquiry: 'బ్యాలెన్స్ తెలుసుకోండి',
    exit: 'బయటకు రావి',
    balance: 'బ్యాలెన్స్',
    enterPin: 'పిన్ నమోదు చేయండి',
    transactionTitle: 'డబ్బు విత్‌డ్రా చేయి', // For withdrawal title
    transactionTitleDeposit: 'డబ్బు డిపాజిట్ చేయి', // For deposit title
    transactionTitleTransfer: 'డబ్బు బదిలీ చేయి', // For transfer title
    transactionTitlePinChange: 'పిన్ మార్చుకోండి', // For PIN change title
    enterAmountLabel: 'మొత్తం నమోదు చేయండి (₹)', // For amount inputs
    enterAmountPlaceholder: 'గరిష్టం: ₹ 99,000', // For amount input placeholder
    enterAccountLabel: 'పొందిన వారి ఖాతా సంఖ్య', // For transfer account input
    enterAccountPlaceholder: '11 అంకెల ఖాతా సంఖ్య నమోదు చేయండి', // For transfer account input placeholder
    enterOtpLabel: 'OTP నమోదు చేయండి', // For OTP input label
    enterOtpPlaceholder: '6 అంకెల OTP నమోదు చేయండి', // For OTP input placeholder
    newPinLabel: 'కొత్త 4-అంకెల పిన్', // For new PIN label
    newPinPlaceholder: '••••', // For new PIN placeholder
    confirmPinLabel: '4-అంకెల పిన్ ని నిర్ధారించండి', // For confirm PIN label
    confirmPinPlaceholder: '••••', // For confirm PIN placeholder
    pinMismatchError: 'పిన్ లు సరిపోలడం లేదు', // For PIN mismatch error
    requiredError: ' అవసరం', // Generic required error suffix
    minAmountError: 'కనిష్టం: ₹100', // For amount min error
    maxAmountError: 'గరిష్టం: ₹99,000', // For amount max error
    divisibleAmountError: '100, 200, లేదా 500 చే భాగించాలి', // For withdrawal amount divisibility
    accountLengthError: 'ఖాతా సంఖ్య ఖచ్చితంగా 11 అంకెలు ఉండాలి', // For transfer account length error
    otpPatternError: 'OTP 6 అంకెలు ఉండాలి', // For OTP pattern error
    pinPatternError: 'పిన్ ఖచ్చితంగా 4 అంకెలు ఉండాలి', // For PIN pattern error
    continueBtn: 'కొనసాగించు', // For Continue buttons
    transferBtn: 'బదిలీ చేయి', // For Transfer button
    changePinBtn: 'పిన్ మార్చుకోండి', // For Change PIN button
    processing: 'ప్రాసెస్ చేస్తున్నది...', // For loading states
    changingPin: 'పిన్ మారుస్తున్నది...', // For PIN change loading state
    availableBalance: 'అందుబాటులో ఉన్న బ్యాలెన్స్', // For balance modal
    okBtn: 'సరే', // For OK button in modal
    thankYou: 'ధన్యవాదాలు!', // For thank you screen
    thankYouText: 'మాతో బ్యాంకింగ్ చేసినందుకు ధన్యవాదాలు', // For thank you screen text
    redirectText: 'ముఖ్య స్క్రీన్ కు మళ్ళీస్తున్నది...', // For redirect text
    // Error messages
    invalidPinError: 'తప్పు పిన్. దయచేసి మళ్ళీ ప్రయత్నించండి.',
    insufficientBalanceError: 'ఈ లావాదేవీకి తగినంత బ్యాలెన్స్ లేదు.',
    accountNotFoundError: 'ఖాతా సంఖ్య కనుగొనబడలేదు. దయచేసి తనిఖీ చేసి మళ్ళీ ప్రయత్నించండి.',
    transactionFailedError: 'లావాదేవీ విఫలమైంది. దయచేసి తర్వాత ప్రయత్నించండి.',
    pinChangeFailedError: 'పిన్ మార్చడం విఫలమైంది. దయచేసి OTP తనిఖీ చేసి మళ్ళీ ప్రయత్నించండి.',
    balanceInquiryFailedError: 'బ్యాలెన్స్ తెలుసుకోలేకపోయాము. తప్పు పిన్.',
    statementFailedError: 'స్టేట్మెంట్ రూపొందించలేకపోయాము. తప్పు పిన్.',
    // Success messages
    withdrawalSuccessMsg: 'డబ్బు విత్డ్రా విజయవంతం!',
    depositSuccessMsg: 'డబ్బు డిపాజిట్ విజయవంతం!',
    transferSuccessMsg: 'డబ్బు బదిలీ విజయవంతం!',
    pinChangeSuccessMsg: 'పిన్ విజయవంతంగా మార్చబడింది!',
    statementSuccessMsg: 'మైని స్టేట్మెంట్ విజయవంతంగా డౌన్లోడ్ అయింది!'
  },
  hindi: {
    title: 'एटीएम सेवाएं',
    subtitle: 'जारी रखने के लिए एक सेवा चुनें',
    withdrawal: 'निकासी',
    deposit: 'जमा',
    transfer: 'धन हस्तांतरण',
    pinChange: 'पिन परिवर्तन',
    miniStatement: 'मिनी स्टेटमेंट',
    balanceInquiry: 'शेष राशि पूछताछ',
    exit: 'बाहर जाएं',
    balance: 'शेष राशि',
    enterPin: 'पिन दर्ज करें',
    transactionTitle: 'नकद निकासी', // For withdrawal title
    transactionTitleDeposit: 'नकद जमा', // For deposit title
    transactionTitleTransfer: 'धन हस्तांतरण', // For transfer title
    transactionTitlePinChange: 'पिन बदलें', // For PIN change title
    enterAmountLabel: 'राशि दर्ज करें (₹)', // For amount inputs
    enterAmountPlaceholder: 'अधिकतम: ₹ 99,000', // For amount input placeholder
    enterAccountLabel: 'प्राप्तकर्ता खाता संख्या', // For transfer account input
    enterAccountPlaceholder: '11 अंकों का खाता नंबर दर्ज करें', // For transfer account input placeholder
    enterOtpLabel: 'ओटीपी दर्ज करें', // For OTP input label
    enterOtpPlaceholder: '6 अंकों का ओटीपी दर्ज करें', // For OTP input placeholder
    newPinLabel: 'नया 4 अंकों का पिन', // For new PIN label
    newPinPlaceholder: '••••', // For new PIN placeholder
    confirmPinLabel: '4 अंकों का पिन पुष्टि करें', // For confirm PIN label
    confirmPinPlaceholder: '••••', // For confirm PIN placeholder
    pinMismatchError: 'पिन मेल नहीं खाता', // For PIN mismatch error
    requiredError: ' आवश्यक है', // Generic required error suffix
    minAmountError: 'न्यूनतम: ₹100', // For amount min error
    maxAmountError: 'अधिकतम: ₹99,000', // For amount max error
    divisibleAmountError: '100, 200, या 500 से विभाज्य होना चाहिए', // For withdrawal amount divisibility
    accountLengthError: 'खाता संख्या ठीक 11 अंकों की होनी चाहिए', // For transfer account length error
    otpPatternError: 'ओटीपी 6 अंकों का होना चाहिए', // For OTP pattern error
    pinPatternError: 'पिन ठीक 4 अंकों का होना चाहिए', // For PIN pattern error
    continueBtn: 'जारी रखें', // For Continue buttons
    transferBtn: 'हस्तांतरण', // For Transfer button
    changePinBtn: 'पिन बदलें', // For Change PIN button
    processing: 'प्रसंस्करण...', // For loading states
    changingPin: 'पिन बदला जा रहा है...', // For PIN change loading state
    availableBalance: 'उपलब्ध शेष राशि', // For balance modal
    okBtn: 'ठीक', // For OK button in modal
    thankYou: 'धन्यवाद!', // For thank you screen
    thankYouText: 'हमारे साथ बैंकिंग करने के लिए धन्यवाद', // For thank you screen text
    redirectText: 'मुख्य स्क्रीन पर पुनः निर्देशित किया जा रहा है...', // For redirect text
    // Error messages
    invalidPinError: 'गलत पिन। कृपया पुनः प्रयास करें।',
    insufficientBalanceError: 'इस लेनदेन के लिए अपर्याप्त शेष राशि।',
    accountNotFoundError: 'खाता संख्या नहीं मिली। कृपया जांचें और पुनः प्रयास करें।',
    transactionFailedError: 'लेनदेन असफल। कृपया बाद में पुनः प्रयास करें।',
    pinChangeFailedError: 'पिन परिवर्तन असफल। कृपया ओटीपी जांचें और पुनः प्रयास करें।',
    balanceInquiryFailedError: 'शेष राशि प्राप्त करने में असमर्थ। गलत पिन।',
    statementFailedError: 'स्टेटमेंट बनाने में असमर्थ। गलत पिन।',
    // Success messages
    withdrawalSuccessMsg: 'नकद निकासी सफल!',
    depositSuccessMsg: 'नकद जमा सफल!',
    transferSuccessMsg: 'धन हस्तांतरण सफल!',
    pinChangeSuccessMsg: 'पिन सफलतापूर्वक बदला गया!',
    statementSuccessMsg: 'मिनी स्टेटमेंट सफलतापूर्वक डाउनलोड हुआ!'
  }
};

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private atmService: AtmService
  ) 
  {
    this.selectedLanguage = localStorage.getItem('selectedLanguage') || 'english';
    this.amountForm = this.fb.group({
      amount: ['', [Validators.required, Validators.min(100), Validators.max(100000), AtmMenuComponent.divisibleValidator,Validators.maxLength(6),Validators.minLength(3)]]
    });

    this.transferForm = this.fb.group({
      accountNumber: ['', [Validators.required, Validators.minLength(11), Validators.maxLength(11)]],
      amount: ['', [Validators.required, Validators.min(100), Validators.max(100000)]]
    });

    this.pinForm = this.fb.group({
      pin: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(4)]]
    });

    this.mobileForm = this.fb.group({
      mobile: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]]
    });

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6), Validators.pattern(/^\d{6}$/)]],
      newPin: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(4), Validators.pattern(/^\d{4}$/)]],
      confirmPin: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(4), Validators.pattern(/^\d{4}$/)]]
    }, { validators: this.pinMatchValidator });
  }

  ngOnInit() {
    this.atmService.currentBalance$.subscribe(balance => {
      this.currentBalance = balance;
    });
  }
  get t() {
    return this.translations[this.selectedLanguage as keyof typeof this.translations] || this.translations['english'];
  }


  pinMatchValidator(group: AbstractControl): ValidationErrors | null {
    const newPin = group.get('newPin')?.value;
    const confirmPin = group.get('confirmPin')?.value;
    return newPin === confirmPin ? null : { pinMismatch: true };
  }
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
  onAmountInput(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length > 6) {
      value = value.substring(0, 6);
    }
    this.amountForm.get('amount')?.setValue(value, { emitEvent: false });
    event.target.value = this.formatIndianCurrency(value);
  }

  onTransferAmountInput(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length > 6) {
      value = value.substring(0, 6);
    }
    this.transferForm.get('amount')?.setValue(value, { emitEvent: false });
    event.target.value = this.formatIndianCurrency(value);
  }

  // Format number with Indian currency commas (e.g., 1,00,000)
  formatIndianCurrency(value: string): string {
    if (!value || value === '') return '';
    
    const num = value.toString();
    if (num.length <= 3) return num;
    
    const lastThree = num.substring(num.length - 3);
    const otherNumbers = num.substring(0, num.length - 3);
    
    if (otherNumbers !== '') {
      return otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
    } else {
      return lastThree;
    }
  }

  onAccountNumberInput(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length > 11) {
      value = value.substring(0, 11);
    }
    event.target.value = value;
    this.transferForm.get('accountNumber')?.setValue(value, { emitEvent: false });
  }

  onPinInput(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length > 4) {
      value = value.substring(0, 4);
    }
    event.target.value = value;
    this.pinForm.get('pin')?.setValue(value, { emitEvent: false });
  }
  // In your AtmMenuComponent class
addToAmount(value: any) {

  // Convert to string
  const input = String(value);

  if (input === 'C') {
    this.amountForm.patchValue({ amount: '' });
    // Update display field
    const displayField = document.querySelector('.amount-input') as HTMLInputElement;
    if (displayField) displayField.value = '';
    return;
  }

  if (input === '←') {
    const currentAmount = this.amountForm.value.amount || '';
    const newAmount = currentAmount.slice(0, -1);
    this.amountForm.patchValue({ amount: newAmount });
    const displayField = document.querySelector('.amount-input') as HTMLInputElement;
    if (displayField) displayField.value = this.formatIndianCurrency(newAmount);
    return;
  }

  // Only digits allowed
  const digits = input.replace(/\D/g, '');
  if (digits !== '') {
    const currentAmount = this.amountForm.value.amount || '';
    const newAmount = currentAmount + digits;
    if (newAmount.length <= 6) {
      this.amountForm.patchValue({ amount: newAmount });
      // Update display field with formatted value
      const displayField = document.querySelector('.amount-input') as HTMLInputElement;
      if (displayField) displayField.value = this.formatIndianCurrency(newAmount);
    }
  }
}


  addToTransferAmount(value: any) {
    const input = String(value);
    
    if (input === 'C') {
      this.transferForm.patchValue({ amount: '' });
      // Update display field
      const displayField = document.querySelector('input[formControlName="amount"]') as HTMLInputElement;
      if (displayField) displayField.value = '';
      return;
    }

    if (input === '←') {
      const currentAmount = this.transferForm.value.amount || '';
      const newAmount = currentAmount.slice(0, -1);
      this.transferForm.patchValue({ amount: newAmount });
      // Update display field with formatted value
      const displayField = document.querySelector('input[formControlName="amount"]') as HTMLInputElement;
      if (displayField) displayField.value = this.formatIndianCurrency(newAmount);
      return;
    }

    const digits = input.replace(/\D/g, '');
    if (digits !== '') {
      const currentAmount = this.transferForm.value.amount || '';
      const newAmount = currentAmount + digits;
      if (newAmount.length <= 6) {
        this.transferForm.patchValue({ amount: newAmount });
        // Update display field with formatted value
        const displayField = document.querySelector('input[formControlName="amount"]') as HTMLInputElement;
        if (displayField) displayField.value = this.formatIndianCurrency(newAmount);
      }
    }
  }

  async executeTransfer() {
    if (this.enteredPin) {
      this.loading = true;
      const { accountNumber, amount } = this.transferForm.value;
      
      const result = await this.atmService.transfer(accountNumber, amount, this.enteredPin);
      this.loading = false;
      
      if (result.success) {
        this.successMessage = `₹${amount} - ${this.t.transferSuccessMsg}`;
        this.completeTransaction();
      } else {
        if (result.error === 'Insufficient balance') {
          this.errorMessage = this.t.insufficientBalanceError || 'Insufficient balance';
        } else {
          this.errorMessage = this.t.invalidPinError;
        }
      }
      setTimeout(() => {
      this.showThankYou = true;
      setTimeout(() => {
        this.router.navigate(['/']);
      }, 3000);
    }, 2000);
    }
  }

  // Transaction initiation methods
  showWithdrawal() {
    this.pendingTransaction = 'withdrawal';
    this.currentView = 'withdrawal';
    this.clearMessages();
  }

  showDeposit() {
    this.pendingTransaction = 'deposit';
    this.currentView = 'deposit';
    this.clearMessages();
  }

  showTransfer() {
    this.pendingTransaction = 'transfer';
    this.currentView = 'transfer';
    this.clearMessages();
  }

  showBalanceInquiry() {
    this.pinEntryTitle = 'Balance Inquiry - Enter PIN';
    this.pendingTransaction = 'balance';
    this.currentView = 'pin-entry';
    this.clearMessages();
  }

  async showPinChange() {
    this.loading = true;
    this.clearMessages();
    
    try {
      // Skip mobile step - directly trigger PIN change with card number
      const cardNumber = this.atmService.getCurrentCard();
      const success = await this.atmService.setDefaultPIN(cardNumber, '');
      
      if (success) {
        this.currentView = 'pin-change';
        this.pinChangeStep = 'otp';
        this.successMessage = 'OTP sent to your registered mobile number';
        setTimeout(() => this.successMessage = '', 3000);
      } else {
        this.errorMessage = 'Failed to initiate PIN change';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    } catch (error) {
      this.errorMessage = 'Failed to initiate PIN change';
      setTimeout(() => this.errorMessage = '', 3000);
    } finally {
      this.loading = false;
    }
  }



  // PIN entry processing
  async processPinEntry() {
    if (this.pinForm.valid) {
      this.enteredPin = this.pinForm.value.pin;
      this.pinForm.reset();
      
      switch (this.pendingTransaction) {
        case 'withdrawal':
          await this.executeWithdrawal();
          break;
        case 'deposit':
          await this.executeDeposit();
          break;
        case 'transfer':
          await this.executeTransfer();
          break;
        case 'balance':
          await this.processBalanceInquiry();
          break;
        case 'statement':
          await this.processMiniStatement();
          break;
      }
    }
  }

  // Transaction processing methods
  async processWithdrawal() {
    if (this.amountForm.valid) {
      this.pinEntryTitle = 'Withdrawal - Enter PIN';
      this.currentView = 'pin-entry';
    }
  }

  async processDeposit() {
    if (this.amountForm.valid) {
      this.pinEntryTitle = 'Deposit - Enter PIN';
      this.currentView = 'pin-entry';
    }
  }

  async executeWithdrawal() {
    if (this.enteredPin) {
      this.loading = true;
      const amount = this.amountForm.value.amount;
      
      const result = await this.atmService.withdraw(amount, this.enteredPin);
      this.loading = false;
      
      if (result.success) {
        this.successMessage = `₹${amount} - ${this.t.withdrawalSuccessMsg}`;
        this.completeTransaction();
      } else {
        if (result.error === 'Insufficient balance') {
          this.errorMessage = this.t.insufficientBalanceError || 'Insufficient balance';
        } else {
          this.errorMessage = this.t.invalidPinError;
        }
      }
      setTimeout(() => {
        this.showThankYou = true;
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 3000);
      }, 2000);
    }
  }

  async executeDeposit() {
    if (this.enteredPin) {
      this.loading = true;
      const amount = this.amountForm.value.amount;
      
      const result = await this.atmService.deposit(amount, this.enteredPin);
      this.loading = false;
      
      if (result.success) {
        this.successMessage = `₹${amount} - ${this.t.depositSuccessMsg}`;
        this.completeTransaction();
      } else {
        this.errorMessage = this.t.invalidPinError;
      }
      
      setTimeout(() => {
        this.showThankYou = true;
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 3000);
      }, 2000);
    }
  }

  async processTransfer() {
    if (this.transferForm.valid) {
      this.loading = true;
      const { accountNumber, amount } = this.transferForm.value;
      
      // First validate account exists
      const accountExists = await this.atmService.validateAccount(accountNumber);
      if (!accountExists) {
        this.loading = false;
        this.errorMessage = this.t.accountNotFoundError;
        setTimeout(() => this.errorMessage = '', 3000);
        return;
      }
      
      // Ask for PIN
      this.pinEntryTitle = 'Money Transfer - Enter PIN';
      this.currentView = 'pin-entry';
      this.loading = false;
    }
  }

  async processBalanceInquiry() {
    if (this.enteredPin) {
      this.loading = true;
      
      const balance = await this.atmService.balanceInquiry(this.enteredPin);
      this.loading = false;
      
      if (balance !== null) {
        this.currentBalance = balance;
        this.showBalanceModal = true;
        this .completeTransaction();
      } else {
        this.errorMessage = this.t.balanceInquiryFailedError;
        setTimeout(() => this.errorMessage = '', 3000);
        this.backToMenu();
      }
      setTimeout(() => {
        this.showThankYou = true;
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 3000);
      }, 2000);
    }
  }

  generateMiniStatement() {
    this.pinEntryTitle = 'Mini Statement - Enter PIN';
    this.pendingTransaction = 'statement';
    this.currentView = 'pin-entry';
    this.clearMessages();
  }

  async processMiniStatement() {
    if (this.enteredPin) {
      this.loading = true;
      
      const success = await this.atmService.generateMiniStatement(this.enteredPin);
      this.loading = false;
      
      if (success) {
        this.successMessage = this.t.statementSuccessMsg;
        this.completeTransaction();
      } else {
        this.errorMessage = this.t.statementFailedError;
      }
      
      setTimeout(() => {
        this.showThankYou = true;
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 3000);
      }, 2000);
    }
  }

  // PIN change flow
  async sendPinChangeOTP() {
    // This method is no longer used - PIN change goes directly to OTP
  }

  async processPinChange() {
    if (this.otpForm.valid) {
      this.loading = true;
      const { otp, newPin } = this.otpForm.value;
      const cardNumber = this.atmService.getCurrentCard();
      
      const success = await this.atmService.setDefaultPIN(cardNumber, newPin, otp);
      this.loading = false;
      
      if (success) {
        this.successMessage = this.t.pinChangeSuccessMsg;
        this.completeTransaction();
      } else {
        this.errorMessage = this.t.pinChangeFailedError;
      }
      
      setTimeout(() => {
        this.showThankYou = true;
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 3000);
      }, 2000);
    }
  }



  closeBalanceModal() {
    this.showBalanceModal = false;
    this.completeTransaction();
  }

  exit() {
    this.router.navigate(['/']);
  }

  completeTransaction() {
    setTimeout(() => {
      this.showThankYou = true;
      setTimeout(() => {
        this.router.navigate(['/']);
      }, 3000);
    }, 2000);
  }

  backToMenu() {
    this.currentView = 'menu';
    this.pinChangeStep = 'mobile';
    this.pendingTransaction = '';
    this.enteredPin = '';
    this.clearMessages();
    this.resetForms();
  }

  resetForms() {
    this.amountForm.reset();
    this.transferForm.reset();
    this.pinForm.reset();
    this.mobileForm.reset();
    this.otpForm.reset();
  }

  clearMessages() {
    this.successMessage = '';
    this.errorMessage = '';
  }

  // Custom validator for withdrawal amounts (divisible by 100, 200, or 500)
  static divisibleValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) return null;
    
    if (value % 100 === 0 || value % 200 === 0 || value % 500 === 0) {
      return null;
    }
    return { divisible: true };
  }
}
