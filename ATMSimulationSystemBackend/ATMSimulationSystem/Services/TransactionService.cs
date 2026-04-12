// Services/TransactionService.cs
using ATMSimulationSystem.DTOs.AuditLogDTOs;
using ATMSimulationSystem.DTOs.OTPDTOs;
using ATMSimulationSystem.DTOs.TransactionDTOs;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using iText.Kernel.Font;
using iText.Kernel.Pdf;
using iText.Layout;
using iText.Layout.Element;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Services
{
    public class TransactionService : ITransactionService
    {
        private readonly ITransactionRepository _repo;
        private readonly IAccountRepository _accountRepo;
        private readonly IATMCardRepository _cardRepo;
        private readonly IOTPService _otpService;
        private readonly IAuditLogService _auditLogService;
        private readonly IEmailService _emailService;

        public TransactionService(
            ITransactionRepository repo,
            IAccountRepository accountRepo,
            IATMCardRepository cardRepo,
            IOTPService otpService,
            IAuditLogService auditLogService,
            IEmailService emailService)
        {
            _repo = repo;
            _accountRepo = accountRepo;
            _cardRepo = cardRepo;
            _otpService = otpService;
            _auditLogService = auditLogService;
            _emailService = emailService;
        }

        public async Task<IEnumerable<GetTransactionDTO>> GetTransactionsByAccountAsync(string accountNumber)
        {
            var transactions = await _repo.GetByAccountAsync(accountNumber);
            return transactions.Select(MapToDTO);
        }

        public async Task<IEnumerable<GetTransactionDTO>> GetAllTransactionWithDTO()
        {
            var transactions = await _repo.GetTransactions();
            return transactions.Select(MapToDTO);
        }

        public async Task<GetTransactionDTO?> GetTransactionByIdAsync(string transactionId)
        {
            var transaction = await _repo.GetByIdAsync(transactionId);
            return transaction == null ? null : MapToDTO(transaction);
        }

        public async Task<(bool Success, string Message, byte[]? PdfBytes, bool OtpSent)> LogTransactionAsync(CreateTransactionDTO dto)
        {
            dto.statust = TransactionStatus.Failed;
            var card = await _cardRepo.GetByCardNumberAsync(dto.CardNumber);
            if (card == null) throw new ArgumentException("Invalid card number.");
            if (card.Status != CardStatus.Active) throw new InvalidOperationException("Card is blocked.");
            if (DateTime.Now > card.ExpiryDate) throw new InvalidOperationException("Card expired.");

            var account = await _accountRepo.GetByIdAsync(card.AccountNumber);
            if (account == null || account.Status != AccountStatus.Active)
                throw new InvalidOperationException("Account inactive.");

            string message = dto.Summary ?? "Transaction processed.";
            bool otpSent = false;
            AuditEventType auditEventType = AuditEventType.TransactionFailed;
            var customer = account.Customer;
            try
            {
                if (dto.Type == TransactionType.PinChange)
                {
                    if (customer == null)
                        throw new InvalidOperationException("Customer not found.");

                    if (string.IsNullOrWhiteSpace(dto.Otp))
                    {
                        OtpPurpose purpose = dto.IsForgotPin ? OtpPurpose.ForgotPin : OtpPurpose.PinChange;
                        await _otpService.GenerateOTPWithDTO(new GenerateOTPDTO
                        {
                            number = customer.MobileNumber,
                            Purpose = purpose,
                            CustomerId = customer.CustomerId,
                            Email = customer.Email
                        });
                        otpSent = true;
                        message = dto.IsForgotPin
                            ? "OTP sent for PIN reset."
                            : "OTP sent to set your default PIN.";
                        return (true, message, null, otpSent);
                    }

                    if (string.IsNullOrWhiteSpace(dto.NewPin))
                        throw new ArgumentException("New PIN required.");

                    OtpPurpose validationPurpose = dto.IsForgotPin ? OtpPurpose.ForgotPin : OtpPurpose.PinChange;
                    bool otpValid = await _otpService.ValidateOTP(new ValidateOTPWithDTO
                    {
                        MobileNumber = customer.MobileNumber,
                        otp = dto.Otp,
                        Purpose = validationPurpose,
                        custid = customer.CustomerId
                    });

                    if (!otpValid)
                        throw new InvalidOperationException("Invalid OTP.");

                    if (!IsValidPin(dto.NewPin))
                        throw new ArgumentException("PIN must be 4-digit numeric.");

                    card.PinHash = HashPin(dto.NewPin);
                    card.IsDefaultPinChanged = true;
                    await _cardRepo.UpdateAsync(card);
                    message = dto.IsForgotPin ? "PIN reset successfully." : "Default PIN set successfully.";
                    auditEventType = AuditEventType.PinChange;
                }
                else
                {
                    if (!card.IsDefaultPinChanged)
                        throw new InvalidOperationException("Set default PIN first.");

                    if (string.IsNullOrWhiteSpace(dto.Pin))
                        throw new ArgumentException("PIN required.");

                    if (HashPin(dto.Pin) != card.PinHash)
                    {
                        card.WrongPinAttempts++;
                        if (card.WrongPinAttempts >= card.AllowedPinAttempts)
                        {
                            card.Status = CardStatus.Blocked;
                            await _cardRepo.UpdateAsync(card);
                            await LogTransactionRecord(dto, card, account);
                            Console.WriteLine("transaction posted in transaction record");
                            throw new InvalidOperationException("Card blocked.");
                        }
                        await _cardRepo.UpdateAsync(card);
                        await LogTransactionRecord(dto, card, account);
                        throw new InvalidOperationException("Invalid PIN.");
                    }

                    if (card.WrongPinAttempts > 0)
                    {
                        card.WrongPinAttempts = 0;
                        await _cardRepo.UpdateAsync(card);
                    }

                    string customerName = $"{customer.FirstName} {customer.LastName}";
                    string subject = "";
                    string emailBody = "";

                    switch (dto.Type)
                    {
                        case TransactionType.Withdrawal:
                            ValidateAmount(dto.Amount, "Withdrawal");
                            if (account.Balance < dto.Amount) throw new InvalidOperationException("Insufficient balance.");
                            account.Balance -= dto.Amount;
                            auditEventType = AuditEventType.Withdrawal;
                            subject = "ATM Withdrawal Confirmation";
                            dto.statust = TransactionStatus.Success;
                            emailBody = $@"
                                <h2>ATM Withdrawal Confirmation</h2>
                                <p>Hello {customerName},</p>
                                <p>A withdrawal of <strong>₹{dto.Amount:N0}</strong> was made from your account:</p>
                                <ul>
                                    <li><strong>Account:</strong> {account.AccountNumber}</li>
                                    <li><strong>Date:</strong> {DateTime.Now:dd MMM yyyy 'at' HH:mm} UTC</li>
                                    <li><strong>Balance:</strong> ₹{account.Balance:N0}</li>
                                </ul>
                                <hr>
                                <p>Thank you for using ATM Simulation System.</p>";
                            break;

                        case TransactionType.Deposit:
                            ValidateAmount(dto.Amount, "Deposit");
                            account.Balance += dto.Amount;
                            auditEventType = AuditEventType.Deposit;
                            subject = "ATM Deposit Confirmation";
                            emailBody = $@"
                                <h2>Deposit Confirmation</h2>
                                <p>Hello {customerName},</p>
                                <p>A deposit of <strong>₹{dto.Amount:N0}</strong> was credited:</p>
                                <ul>
                                    <li><strong>Account:</strong> {account.AccountNumber}</li>
                                    <li><strong>Date:</strong> {DateTime.Now:dd MMM yyyy 'at' HH:mm} UTC</li>
                                    <li><strong>Balance:</strong> ₹{account.Balance:N0}</li>
                                </ul>
                                <hr>
                                <p>Thank you for using ATM Simulation System.</p>";
                            dto.statust = TransactionStatus.Success;
                            break;

                        case TransactionType.Transfer:
                            ValidateAmount(dto.Amount, "Transfer");
                            if (string.IsNullOrWhiteSpace(dto.ToAccountNumber))
                                throw new ArgumentException("Recipient account required.");
                            if (dto.ToAccountNumber == card.AccountNumber)
                                throw new ArgumentException("Cannot transfer to same account.");
                            if (account.Balance < dto.Amount)
                                throw new InvalidOperationException("Insufficient balance.");

                            var toAccount = await _accountRepo.GetByIdAsync(dto.ToAccountNumber);
                            if (toAccount == null) throw new ArgumentException("Recipient not found.");
                            if (toAccount.Status != AccountStatus.Active)
                                throw new ArgumentException("Recipient account inactive.");

                            account.Balance -= dto.Amount;
                            toAccount.Balance += dto.Amount;
                            toAccount.UpdatedAt = DateTime.UtcNow;
                            await _accountRepo.UpdateAsync(toAccount);
                            auditEventType = AuditEventType.Transfer;
                            subject = "Fund Transfer Confirmation";
                            emailBody = $@"
                                <h2>Fund Transfer Confirmation</h2>
                                <p>Hello {customerName},</p>
                                <p>You transferred <strong>₹{dto.Amount:N0}</strong> to:</p>
                                <ul>
                                    <li><strong>Recipient:</strong> {dto.ToAccountNumber}</li>
                                    <li><strong>From Account:</strong> {account.AccountNumber}</li>
                                    <li><strong>Date:</strong> {DateTime.UtcNow:dd MMM yyyy 'at' HH:mm} UTC</li>
                                    <li><strong>Balance:</strong> ₹{account.Balance:N0}</li>
                                </ul>
                                <hr>
                                <p>Thank you for using ATM Simulation System.</p>";
                            dto.statust = TransactionStatus.Success;
                            break;

                        case TransactionType.BalanceInquiry:
                            message = $"Current balance: ₹{account.Balance:C}";
                            auditEventType = AuditEventType.BalanceInquiry;
                            break;

                        case TransactionType.MiniStatement:
                            message = "Mini statement requested.";
                            auditEventType = AuditEventType.MiniStatement;
                            break;

                        default:
                            throw new ArgumentException("Unsupported transaction type.");
                    }

                    account.UpdatedAt = DateTime.Now;
                    await _accountRepo.UpdateAsync(account);

                    if (dto.Type is not TransactionType.BalanceInquiry && dto.Type is not TransactionType.MiniStatement)
                    {
                        await LogTransactionRecord(dto, card, account);
                    }

                    // Send email notification
                    if (!string.IsNullOrEmpty(subject) && customer?.Email != null)
                    {
                        try
                        {
                            await _emailService.SendEmailAsync(customer.Email, subject, emailBody);
                        }
                        catch (Exception ex)
                        {
                            Console.WriteLine($"Email failed: {ex.Message}");
                        }
                    }
                    card.NumberOfTransactions += 1;
                }

                await _auditLogService.CreateLogAsync(new CreateAuditLogDTO
                {
                    AccountNumber = account.AccountNumber,
                    EventType = auditEventType,
                    Description = message,
                    InitiatedBy = InitiatorType.Customer
                });

                return (true, message, null, otpSent);
            }
            catch (Exception ex)
            {
                await _auditLogService.CreateLogAsync(new CreateAuditLogDTO
                {
                    AccountNumber = account.AccountNumber,
                    EventType = AuditEventType.TransactionFailed,
                    Description = ex.Message,
                    InitiatedBy = InitiatorType.Customer
                });
                throw;
            }
        }

        public async Task<byte[]?> GenerateMiniStatementPdfAsync(string accountNumber)
        {
            var transactions = (await _repo.GetByAccountAsync(accountNumber))
                .OrderByDescending(t => t.TransactionDate)
                .Take(10)
                .ToList();

            if (!transactions.Any()) return null;

            using var memoryStream = new MemoryStream();
            using var writer = new PdfWriter(memoryStream);
            using var pdf = new PdfDocument(writer);

            var boldFont = PdfFontFactory.CreateFont("Helvetica-Bold");
            var regularFont = PdfFontFactory.CreateFont("Helvetica");
            var document = new Document(pdf);

            document.Add(new Paragraph("ATM MINI STATEMENT")
                .SetTextAlignment(iText.Layout.Properties.TextAlignment.CENTER)
                .SetFontSize(16)
                .SetFont(boldFont));

            document.Add(new Paragraph($"Account: {accountNumber}").SetFontSize(12).SetFont(regularFont));
            document.Add(new Paragraph($"Generated: {DateTime.Now:yyyy-MM-dd HH:mm} UTC\n").SetFont(regularFont));

            var table = new Table(5);
            table.SetFont(regularFont);
            table.AddHeaderCell(new Cell().Add(new Paragraph("Date").SetFont(boldFont)));
            table.AddHeaderCell(new Cell().Add(new Paragraph("Type").SetFont(boldFont)));
            table.AddHeaderCell(new Cell().Add(new Paragraph("Amount").SetFont(boldFont)));
            table.AddHeaderCell(new Cell().Add(new Paragraph("Balance").SetFont(boldFont)));
            table.AddHeaderCell(new Cell().Add(new Paragraph("Status").SetFont(boldFont)));

            foreach (var t in transactions)
            {
                table.AddCell(t.TransactionDate.ToString("MM/dd HH:mm"));
                table.AddCell(t.Type.ToString());
                table.AddCell(t.TransferAmount == 0 ? "-" : t.TransferAmount.ToString("C"));
                table.AddCell(t.BalanceAfter.ToString("C"));
                table.AddCell(t.Status.ToString());
            }

            document.Add(table);
            document.Close();
            return memoryStream.ToArray();
        }

        public async Task<ATMCard?> GetCardByNumberAsync(string cardNumber)
        {
            return await _cardRepo.GetByCardNumberAsync(cardNumber);
        }

        private async Task LogTransactionRecord(CreateTransactionDTO dto, ATMCard card, Account account)
        {
            var transaction = new Transaction
            {
                TransactionId = Guid.NewGuid().ToString("N")[..12].ToUpper(),
                Type = dto.Type,
                AccountNumber = card.AccountNumber,
                ToAccountNumber = dto.ToAccountNumber,
                TransferAmount = dto.Amount,
                BalanceAfter = account.Balance,
                Status = dto.statust,
                Summary = dto.Summary ?? $"{dto.Type} of ₹{dto.Amount:N0}",
                TransactionDate = DateTime.Now,
                ReferenceId = dto.ReferenceId ?? Guid.NewGuid().ToString("N")[..10].ToUpper(),
                
            };

            await _repo.AddAsync(transaction);
        }

        private static void ValidateAmount(decimal amount, string operation)
        {
            if (amount <= 0)
                throw new ArgumentException($"{operation} amount must be positive.");
        }

        private static bool IsValidPin(string pin) =>
            !string.IsNullOrWhiteSpace(pin) && pin.Length == 4 && pin.All(char.IsDigit);

        private static string HashPin(string pin)
        {
            using var sha256 = System.Security.Cryptography.SHA256.Create();
            var bytes = Encoding.UTF8.GetBytes(pin);
            var hash = sha256.ComputeHash(bytes);
            return Convert.ToHexString(hash).ToLowerInvariant();
        }

        private static GetTransactionDTO MapToDTO(Transaction t)
        {
            return new GetTransactionDTO
            {
                TransactionId = t.TransactionId,
                Type = t.Type,
                AccountNumber = t.AccountNumber,
                ToAccountNumber = t.ToAccountNumber,
                Amount = t.TransferAmount,
                BalanceAfter = t.BalanceAfter,
                Status = t.Status,
                Summary = t.Summary,
                TransactionDate = t.TransactionDate,
                ReferenceId = t.ReferenceId
            };
        }
    }
}