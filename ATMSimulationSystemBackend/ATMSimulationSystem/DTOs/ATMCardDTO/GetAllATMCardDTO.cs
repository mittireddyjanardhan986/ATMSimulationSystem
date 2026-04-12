// DTOs/ATMCardDTOs/GetAllATMCardDTO.cs
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.ATMCardDTOs
{
    public class GetAllATMCardDTO
    {
        public int CardId { get; set; }
        public string CardNumber { get; set; } = null!;
        public string AccountNumber { get; set; } = null!;
        public string CVV { get; set; } = null!;
        public DateTime ExpiryDate { get; set; }
        public string Status { get; set; }
        public int WrongPinAttempts { get; set; }
        public bool IsDefaultPinChanged { get; set; }
        public int NumberOfTransactions { get; set; }
    }
}