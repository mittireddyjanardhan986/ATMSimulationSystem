using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Amazon.Auth.AccessControlPolicy;
using Microsoft.EntityFrameworkCore;

namespace ATMSimulationSystem.Models
{
    public enum AccountStatus { Active, Dormant, Closed, Frozen }
    public enum AccountType { Savings, Current }
    public class Account
    {
        [Key]
        [RegularExpression(@"^\d{11}$")]
        public string AccountNumber { get; set; }

        [Required]
        [ForeignKey(nameof(Customer))]
        public string CustomerId { get; set; } // matches Customer.CustomerId

        public Customer Customer { get; set; }

        [Required]
        public AccountType AccountType { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Balance { get; set; } = 0m;

        [Required]
        [ForeignKey(nameof(Bank))]
        public int BankId { get; set; }
        public Bank Bank { get; set; }

        public AccountStatus Status { get; set; } = AccountStatus.Active;

        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public DateTime UpdatedAt { get; set; } = DateTime.Now;

        // One-to-many with Transactions
        public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();

        public ATMCard? AtmCard { get; set; }
    }
}
