// DTOs/ATMCardDTOs/CreateATMCardDTO.cs
using System.ComponentModel.DataAnnotations;

namespace ATMSimulationSystem.DTOs.ATMCardDTOs
{
    public class CreateATMCardDTO
    {
        [Required]
        public string AccountNumber { get; set; }
    }
}