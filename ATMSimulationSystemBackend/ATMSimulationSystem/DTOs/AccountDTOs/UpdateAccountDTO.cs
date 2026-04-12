// DTOs/AccountDTOs/UpdateAccountDTO.cs
using System.ComponentModel.DataAnnotations;
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.AccountDTOs
{
    public class UpdateAccountDTO
    {
        [Required]
        public string AccountNumber { get; set; }
        [Required]
        public AccountStatus status { get; set; }
        public decimal? Balance { get; set; }
    }
}