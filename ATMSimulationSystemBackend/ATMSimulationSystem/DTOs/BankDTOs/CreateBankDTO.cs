// DTOs/BankDTOs/CreateBankDTO.cs
using System.ComponentModel.DataAnnotations;

namespace ATMSimulationSystem.DTOs.BankDTOs
{
    public class CreateBankDTO
    {
        [Required, StringLength(100)]
        public string BankName { get; set; } = null!;

        [Required, StringLength(10)]
        public string IFSCCode { get; set; } = null!;

        public string Branch { get; set; }
    }
}