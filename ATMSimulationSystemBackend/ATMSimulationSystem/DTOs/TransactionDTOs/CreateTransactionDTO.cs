// DTOs/TransactionDTOs/CreateTransactionDTO.cs
using System.ComponentModel.DataAnnotations;
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.TransactionDTOs
{
    public class CreateTransactionDTO
    {
        [Required]
        public string CardNumber { get; set; }

        // For all transactions (except PinChange): user enters PIN
        public string? Pin { get; set; }

        // For PinChange only
        public string? Otp { get; set; }
        public string? NewPin { get; set; }

        [Required]
        public TransactionType Type { get; set; }

        public string ToAccountNumber { get; set; } = string.Empty;
        public decimal Amount { get; set; } = 0;
        public string? Summary { get; set; }
        public string? ReferenceId { get; set; }
        public TransactionStatus statust { get; set; }
        public bool IsForgotPin { get; set; } = false;
    }
}