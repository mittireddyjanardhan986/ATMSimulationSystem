// Services/ATMCardService.cs
using ATMSimulationSystem.DTOs.AccountDTOs;
using ATMSimulationSystem.DTOs.ATMCardDTO;
using ATMSimulationSystem.DTOs.ATMCardDTOs;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using System;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Services
{
    public class ATMCardService : IATMCardService
    {
        private readonly IATMCardRepository _repo;
        private readonly IAccountRepository _accountRepo;
        private readonly IEmailService _emaiservice;

        public ATMCardService(IATMCardRepository repo, IAccountRepository accountRepo, IEmailService emaiservice)
        {
            _repo = repo;
            _accountRepo = accountRepo;
            _emaiservice = emaiservice;
        }

        public async Task<GetAllATMCardDTO?> GetCardByAccountAsync(string accountNumber)
        {
            var card = await _repo.GetByAccountAsync(accountNumber);
            return card == null ? null : MapToDTO(card);
        }
        public async Task<GetAllATMCardDTO?> GetCardDetails(string cardnumber)
        {
            var card = await _repo.GetByCardNumberAsync(cardnumber);
            if(card==null)
            {
                throw new Exception("Card Not Found");
            }
            return card == null ? null : MapToDTO(card);
        }

        public async Task UpdateATMCardAsync(UpdateATMCardDTO dto)
        {
            var existing = await _repo.GetByCardNumberAsync(dto.Cardnumber);
            if(dto.Status!=existing.Status)
            {
                existing.Status = dto.Status;
            }
            existing.WrongPinAttempts = 0;
            await _repo.UpdateAsync(existing);
        }
        public async Task CreateCardAsync(CreateATMCardDTO dto)
        {
            // Validate account exists
            var account = await _accountRepo.GetByIdAsync(dto.AccountNumber);
            if (account == null)
                throw new ArgumentException("Account not found.");

            // Ensure no card exists for this account
            if (await _repo.GetByAccountAsync(dto.AccountNumber) != null)
                throw new InvalidOperationException("Card already exists for this account.");

            // Generate card number (16-digit)
            string cardNumber = Generate16DigitNumber();
            // Generate CVV (3-digit)
            string cvv = Generate3DigitNumber();
            // Set expiry (3 years from now)
            DateTime expiry = DateTime.Now.AddYears(3);

            // Hash PIN
            string DefaultPin = "0000";
            string pinHash = HashPin(DefaultPin);

            var card = new ATMCard() { };
            card.CardNumber = cardNumber;
            card.AccountNumber = dto.AccountNumber;
            card.CVV = cvv;
            card.ExpiryDate = expiry;
            card.Status = CardStatus.Active;
            card.PinHash = pinHash;
            card.IsDefaultPinChanged = false; // Default PIN not changed yet
            card.WrongPinAttempts = 0;
            card.NumberOfTransactions = 0;
            var cardDetailsBody = $@"
                <h2>Your New ATM Card Details</h2>
                <p>Dear Valued Customer,</p>
                <p>We are pleased to inform you that your new ATM card has been successfully issued.</p>
    
                <div style='background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0;'>
                    <h3>Card Information:</h3>
                    <p><strong>Card Number:</strong> **** **** **** {cardNumber}</p>
                    <p><strong>Account Number:</strong> ****{dto.AccountNumber}</p>
                    <p><strong>Expiry Date:</strong> {expiry:MM/yyyy}</p>
                     <p><strong>Expiry Date:</strong> {account.CustomerId}</p>
                    <p><strong>Card Status:</strong> <span style='color: #28a745; font-weight: bold;'>{card.Status}</span></p>
                </div>
    
                <div style='background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 10px; border-radius: 5px; margin: 15px 0;'>
                    <strong>Important Security Notes:</strong>
                    <ul>
                        <li>Your CVV is confidential and should never be shared with anyone</li>
                        <li>Do not share your card details over phone or email</li>
                        <li>Keep your card safe and report any suspicious activity immediately</li>
                    </ul>
                </div>
    
                <p><em>For security reasons, the full card number and CVV are not displayed in this email.</em></p>
                <hr>
                <p>Thank you for using ATM Simulation System.<br>
                — The ATM Team</p>
            ";

            await _emaiservice.SendEmailAsync(
                account.Customer.Email, // Replace with actual customer email
                "Your New ATM Card Details - ATM Simulation System",
                cardDetailsBody
            );
            await _repo.AddAsync(card);
        }


        public async Task<bool> ValidatePinAsync(string cardNumber, string pin)
        {
            var card = await _repo.GetByCardNumberAsync(cardNumber);
            if (card == null || card.Status != CardStatus.Active || DateTime.Now > card.ExpiryDate)
                return false;

            string inputHash = HashPin(pin);

            if (inputHash == card.PinHash)
            {
                // Reset wrong attempts on success
                card.WrongPinAttempts = 0;
                await _repo.UpdateAsync(card);
                return true;
            }
            else
            {
                // Increment wrong attempts
                card.WrongPinAttempts++;
                if (card.WrongPinAttempts >= card.AllowedPinAttempts)
                {
                    card.Status = CardStatus.Blocked;
                }
                await _repo.UpdateAsync(card);
                return false;
            }
        }

        public async Task<IEnumerable<GetAllATMCardDTO>> GetAllCardDetailsAsync()
        {
            var cards = await _repo.GetAllAsync();
            return cards.Select(p => new GetAllATMCardDTO()
            {
                CardId = p.CardId,
                CardNumber = p.CardNumber,
                AccountNumber = p.AccountNumber,
                CVV = p.CVV,
                ExpiryDate = p.ExpiryDate,
                Status = p.Status.ToString(),
                WrongPinAttempts = p.WrongPinAttempts,
                IsDefaultPinChanged = p.IsDefaultPinChanged,
                NumberOfTransactions = p.NumberOfTransactions
            });
        }
        public async Task ResetPinAttemptsAsync(string cardNumber)
        {
            var card = await _repo.GetByCardNumberAsync(cardNumber);
            if (card != null)
            {
                card.WrongPinAttempts = 0;
                await _repo.UpdateAsync(card);
            }
        }

        public async Task IncrementTransactionCountAsync(string cardNumber)
        {
            var card = await _repo.GetByCardNumberAsync(cardNumber);
            if (card != null)
            {
                card.NumberOfTransactions++;
                await _repo.UpdateAsync(card);
            }
        }

        // === Helper Methods ===

        private string Generate16DigitNumber()
        {
            string num;
            bool exists=false;
            do
            {
                string fpart = new Random().Next(100000001, 999999999).ToString();
                string lpart = new Random().Next(1000001, 9999999).ToString();
                num = fpart + lpart;
                var exists1 = _repo.GetByCardNumberAsync(num);
                if(exists1==null)
                {
                    exists= true;
                }
            }while(exists);
            return num;
        }

        private string Generate3DigitNumber()
        {
            string num;
            bool exists = false;
            do
            {
                string fpart = new Random().Next(101, 999).ToString();
                num = fpart;
                var exists1 = _repo.GetByCardNumberAsync(num);
                if (exists1 == null)
                {
                    exists = true;
                }
            } while (exists);
            return num;
        }

        private string HashPin(string pin)
        {
            using var sha256 = SHA256.Create();
            var bytes = Encoding.UTF8.GetBytes(pin);
            var hash = sha256.ComputeHash(bytes);
            return Convert.ToHexString(hash).ToLowerInvariant();
        }

        private static GetAllATMCardDTO MapToDTO(ATMCard c) => new()
        {
            CardId = c.CardId,
            CardNumber = c.CardNumber,
            AccountNumber = c.AccountNumber,
            CVV = c.CVV,
            ExpiryDate = c.ExpiryDate,
            Status = c.Status.ToString(),
            WrongPinAttempts = c.WrongPinAttempts,
            IsDefaultPinChanged = c.IsDefaultPinChanged,
            NumberOfTransactions = c.NumberOfTransactions
        };
    }
}