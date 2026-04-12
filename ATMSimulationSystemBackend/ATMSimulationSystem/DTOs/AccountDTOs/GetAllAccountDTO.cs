// DTOs/AccountDTOs/GetAllAccountDTO.cs
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.AccountDTOs
{
    public class GetAllAccountDTO
    {
        public string AccountNumber { get; set; } = null!;
        public string CustomerId { get; set; } = null!;
        public string CustomerName { get; set; } = null!; // Optional: derived
        public string BankName { get; set; } = null!;
        public AccountType AccountType { get; set; }
        public string Status { get; set; }
        public decimal Balance { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}