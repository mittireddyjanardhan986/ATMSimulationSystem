# ATM Simulation System - Backend API Integration

This document outlines the complete integration of the Angular frontend with the .NET backend APIs.

## Backend API Endpoints

### Authentication
- **POST** `https://localhost:7279/api/Auth/login`
  - Login for admins and managers
  - Role-based authentication

### OTP Management
- **POST** `https://localhost:7279/api/OTP/Generate` - Generate OTP
- **POST** `https://localhost:7279/api/OTP/Validate` - Validate OTP
- **GET** `https://localhost:7279/api/OTP` - Get all OTPs

### Customer Management
- **POST** `https://localhost:7279/api/Customer` - Create customer
- **GET** `https://localhost:7279/api/Customer` - Get all customers
- **GET** `https://localhost:7279/api/Customer/custid?custid={id}` - Get customer by ID
- **PUT** `https://localhost:7279/api/Customer/custid` - Update customer
- **DELETE** `https://localhost:7279/api/Customer/custid?custid={id}` - Delete customer

### Account Management
- **GET** `https://localhost:7279/api/Accounts` - Get all accounts
- **POST** `https://localhost:7279/api/Accounts` - Create account
- **PUT** `https://localhost:7279/api/Accounts` - Update account
- **GET** `https://localhost:7279/api/Accounts/{accountNumber}` - Get account by number
- **GET** `https://localhost:7279/api/Accounts/customer/{customerId}` - Get accounts by customer
- **DELETE** `https://localhost:7279/api/Accounts/{accountNumber}` - Delete account

### ATM Card Management
- **POST** `https://localhost:7279/api/ATMCard` - Create ATM card
- **GET** `https://localhost:7279/api/ATMCard/account/{accountNumber}` - Get card by account

### Transaction Management
- **GET** `https://localhost:7279/api/Transaction/account/{accountNumber}` - Get transactions
- **POST** `https://localhost:7279/api/Transaction` - Process transactions (withdrawal, deposit, transfer, etc.)

### Bank Management
- **GET** `https://localhost:7279/api/Banks` - Get all banks
- **POST** `https://localhost:7279/api/Banks` - Create bank
- **GET** `https://localhost:7279/api/Banks/{id}` - Get bank by ID
- **PUT** `https://localhost:7279/api/Banks/{id}` - Update bank
- **GET** `https://localhost:7279/api/Banks/ifsc/{ifscCode}` - Get bank by IFSC
- **DELETE** `https://localhost:7279/api/Banks/{id}` - Delete bank

### Admin Management
- **POST** `https://localhost:7279/api/Admin/managers` - Create manager

### Audit Logs
- **GET** `https://localhost:7279/api/AuditLogs` - Get all audit logs
- **GET** `https://localhost:7279/api/AuditLogs/account/{accountNumber}` - Get logs by account

## Frontend Integration

### Services Updated

1. **ApiService** (`src/app/services/api.service.ts`)
   - Complete integration with all backend endpoints
   - Proper HTTP parameter handling
   - Error handling

2. **AuthService** (`src/app/services/auth.service.ts`)
   - JWT token management
   - Role-based authentication
   - Session management

3. **AtmService** (`src/app/services/atm.service.ts`)
   - ATM transaction processing
   - PIN validation
   - Balance management

4. **ApiIntegrationService** (`src/app/services/api-integration.service.ts`)
   - Comprehensive examples of API usage
   - Helper methods for common operations

### Components Updated

1. **AdminDashboardComponent**
   - Real backend integration for all admin/manager functions
   - Role-based feature access
   - Error handling and loading states

2. **AtmMainComponent**
   - Backend authentication for admin/manager login
   - OTP integration for PIN reset
   - Card validation

3. **AtmMenuComponent**
   - PIN-based transaction processing
   - Real-time balance updates
   - Transaction history integration

### Authentication Flow

1. **Admin/Manager Login**:
   ```typescript
   const response = await this.authService.login({ email, password });
   // JWT token stored automatically
   // Role-based navigation
   ```

2. **ATM User Flow**:
   ```typescript
   // Card validation
   const isValid = await this.atmService.validateCard(cardNumber);
   
   // OTP for PIN reset
   await this.atmService.sendOTP(mobileNumber, 'ForgotPin');
   await this.atmService.validateOTP(mobileNumber, otp, 'ForgotPin');
   
   // PIN reset
   await this.atmService.forgotPin(cardNumber, mobileNumber, newPin, otp);
   ```

### Transaction Processing

All ATM transactions now require PIN validation:

```typescript
// Withdrawal
await this.atmService.withdraw(cardNumber, pin, amount);

// Deposit
await this.atmService.deposit(cardNumber, pin, amount);

// Transfer
await this.atmService.transfer(cardNumber, pin, toAccountNumber, amount);

// Balance Inquiry
const balance = await this.atmService.getBalance(cardNumber, pin);

// Mini Statement
const transactions = await this.atmService.getMiniStatement(cardNumber, pin);
```

### Error Handling

- **AuthInterceptor**: Adds JWT tokens to authenticated requests
- **ErrorInterceptor**: Handles 401 errors and redirects to login
- **Service-level**: Try-catch blocks with user-friendly error messages

### Security Features

1. **JWT Authentication**: Secure token-based authentication
2. **Role-based Access**: Admin vs Manager permissions
3. **PIN Protection**: All ATM operations require PIN
4. **OTP Verification**: Secure PIN reset process
5. **Session Management**: Automatic logout on token expiry

## Usage Examples

### Creating a Customer (Manager)
```typescript
await this.apiService.createCustomer(
  'John', 'Doe', '9876543210', 
  '123456789012', 'ABCDE1234F', 
  'john@example.com'
);
```

### Processing ATM Withdrawal
```typescript
const success = await this.atmService.withdraw(
  '1234567890123456', '1234', 5000
);
```

### Admin Creating Manager
```typescript
await this.apiService.createManager({
  email: 'manager@bank.com',
  fullName: 'Bank Manager',
  password: 'auto-generated'
});
```

## Environment Configuration

Update `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'https://localhost:7279/api'
};
```

## Testing the Integration

1. Start the backend API server
2. Run the Angular application: `ng serve`
3. Test admin login with valid credentials
4. Test ATM operations with card numbers
5. Verify OTP functionality for PIN reset

## Notes

- All API calls include proper error handling
- Loading states are implemented for better UX
- JWT tokens are automatically managed
- Role-based features are properly restricted
- Mock data has been replaced with real API calls