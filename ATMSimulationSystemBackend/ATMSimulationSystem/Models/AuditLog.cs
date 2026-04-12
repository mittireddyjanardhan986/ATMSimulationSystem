using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ATMSimulationSystem.Models
{
    public enum AuditEventType
    {
        MiniStatement,
        Deposit,
        Withdrawal,
        Transfer,
        BalanceInquiry,
        PinChange,
        OtpGenerated,
        TransactionFailed,
        AccountFrozen
    }
    public enum InitiatorType { System, Customer, Admin, ATM }

    public class AuditLog
    {
        [Key] 
        public long Id { get; set; }
        [ForeignKey(nameof(AccountNumber))]
        public string AccountNumber { get; set; }
        public Account Account { get; set; }
        [Required]
        public AuditEventType EventType { get; set; }
        [MaxLength(500)]
        public string Description { get; set; }
        public DateTime CreatedAt { get; set; }=DateTime.Now;
        public InitiatorType InitiatedBy { get; set; } = InitiatorType.System;
    }

}
