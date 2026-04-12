using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace ATMSimulationSystem.Models
{
    public enum CardStatus { Active, Blocked, Expired, Stolen }
    [Index(nameof(CardNumber),IsUnique =true)]
    public class ATMCard
    {
        [Key]
        public int CardId { get; set; }

        [Required]
        [RegularExpression(@"^\d{16}$", ErrorMessage = "Card number must be 16 digits")]
        public string CardNumber { get; set; }

        [ForeignKey(nameof(Account))]    
        public string AccountNumber { get; set; }
        public Account Account { get; set; }

        [Required]
        [StringLength(3)]
        public string CVV { get; set; }

        [Required]
        public DateTime ExpiryDate { get; set; }
        public CardStatus Status { get; set; } = CardStatus.Active;

        public int WrongPinAttempts { get; set; } = 0;
        public int AllowedPinAttempts { get; set; } = 3;

        [Required]
        public string PinHash { get; set; } 

        public bool IsDefaultPinChanged { get; set; } = false;

        public int NumberOfTransactions { get; set; } = 0;
    }

}
