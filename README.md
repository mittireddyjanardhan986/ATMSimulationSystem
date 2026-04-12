# ATM Simulation System - Angular Frontend

A complete, responsive Angular frontend for the ATM Simulation System with admin/manager portal.

## Features

### 🏧 Public ATM Interface
- **Card Entry**: 16-digit ATM card number input
- **PIN Reset/Forgot PIN**: OTP-based PIN reset flow
- **Language Selection**: English, Hindi, Telugu
- **ATM Services**:
  - Cash Withdrawal (with numeric keypad)
  - Cash Deposit
  - Fund Transfer
  - Mini Statement (PDF download)
  - Balance Inquiry
  - PIN Change

### 👨‍💼 Admin/Manager Portal
- **Admin Functions**:
  - Add Banks (Name, IFSC, Branch)
  - Add Managers (auto-generated passwords)
- **Manager Functions**:
  - Create Customers (with Aadhaar/PAN)
  - Create Accounts (link customer + bank)
  - Issue ATM Cards (auto-generated 16-digit numbers)
  - View Reports (Transactions, OTPs, Audit Logs)

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- Angular CLI (`npm install -g @angular/cli`)

### Installation
1. Navigate to project directory:
   ```bash
   cd ATMSimulationSystem
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   ng serve
   ```

4. Open browser and navigate to `http://localhost:4200`

## Usage Flow

### ATM User Flow
1. **Main Screen**: Enter 16-digit card number
2. **PIN Reset**: Click "Forgot PIN" → Enter mobile → Enter OTP (use: 1234) → Set new PIN
3. **Language Selection**: Choose preferred language
4. **ATM Menu**: Select desired service
5. **Transaction**: Complete transaction → Thank you screen → Auto-redirect

### Admin/Manager Flow
1. **Main Screen**: Click "Login as Admin/Manager" (top-left)
2. **Login**: Enter credentials (any email/password for demo)
3. **Dashboard**: Access management functions based on role

## Demo Credentials
- **OTP for PIN Reset**: `1234`
- **Admin/Manager Login**: Any email and password (demo mode)
- **Sample Card Numbers**: Any 16-digit number
- **Initial Balance**: ₹50,000 (for demo)

## Key Components

- `AtmMainComponent`: Card entry and PIN reset
- `LanguageSelectionComponent`: Language selection
- `AtmMenuComponent`: Main ATM services menu
- `AdminDashboardComponent`: Admin/Manager portal
- `AtmService`: Business logic and mock API calls

## Mobile-First Design
- Responsive design optimized for touchscreen devices
- Large buttons and clear typography
- High contrast colors for accessibility
- Auto-focus on input fields

## Integration Notes
- Ready for backend integration via `/api/...` endpoints
- JWT authentication support for admin/manager roles
- Mock data and API calls for demonstration
- Form validation and error handling

## Build for Production
```bash
ng build --prod
```

The build artifacts will be stored in the `dist/` directory.

## Customization
- Update API endpoints in `AtmService`
- Modify language options in `LanguageSelectionComponent`
- Customize styling in `src/styles.css`
- Add real authentication in admin components