// DTOs/AccountDTOs/CreateAccountDTO.cs
using System.ComponentModel.DataAnnotations;
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.AccountDTOs
{
    public class CreateAccountDTO
    {

        [Required]
        public string CustomerId { get; set; }

        [Required]
        public int BankId { get; set; }

        public AccountType AccountType { get; set; } = AccountType.Savings;

        public AccountStatus Status { get; set; } = AccountStatus.Active;

        public decimal Balance { get; set; } = 0m;
    }
}