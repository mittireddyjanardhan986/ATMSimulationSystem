using System.ComponentModel.DataAnnotations;
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.ATMCardDTO
{
    public class UpdateATMCardDTO
    {
        [Required]
        public string Cardnumber { get; set; }
        public CardStatus Status { get; set; } = CardStatus.Active;

        public int WrongPinAttempts { get; set; } = 0;
    }
}
