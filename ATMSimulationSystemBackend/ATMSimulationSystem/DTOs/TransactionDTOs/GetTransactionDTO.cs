// DTOs/TransactionDTOs/GetTransactionDTO.cs
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.TransactionDTOs
{
    public class GetTransactionDTO
    {
        public string TransactionId { get; set; } = null!;
        public TransactionType Type { get; set; }
        public string AccountNumber { get; set; } = null!;
        public string ToAccountNumber { get; set; } = null!;
        public decimal Amount { get; set; }
        public decimal BalanceAfter { get; set; }
        public TransactionStatus Status { get; set; }
        public string Summary { get; set; } = null!;
        public DateTime TransactionDate { get; set; }
        public string ReferenceId { get; set; } = null!;
    }
}