using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace ATMSimulationSystem.Models
{
    public enum TransactionType
    {
        Withdrawal,
        Deposit,
        Transfer,
        MiniStatement,
        PinChange,
        BalanceInquiry
    }
    public enum TransactionStatus { Pending, Success, Failed }

    public class Transaction
    {
        [Key]
        public string TransactionId { get; set; }

        public TransactionType Type { get; set; }

        [Required]
        [ForeignKey(nameof(AccountNumber))]
        public string AccountNumber { get; set; }
        public Account Account { get; set; }
        public string ToAccountNumber { get; set; } 

        [Column(TypeName = "decimal(18,2)")]
        public decimal TransferAmount { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal BalanceAfter { get; set; }   //Remaining Balance

        public TransactionStatus Status { get; set; } = TransactionStatus.Pending;

        public string Summary { get; set; } 

        public DateTime TransactionDate { get; set; }

        public string ReferenceId { get; set; } 
    }

}
