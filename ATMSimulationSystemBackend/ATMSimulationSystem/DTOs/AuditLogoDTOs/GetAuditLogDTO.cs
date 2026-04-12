// DTOs/AuditLogDTOs/GetAuditLogDTO.cs
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.AuditLogDTOs
{
    public class GetAuditLogDTO
    {
        public long Id { get; set; }
        public string AccountNumber { get; set; } = null!;
        public AuditEventType EventType { get; set; }
        public string Description { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
        public InitiatorType InitiatedBy { get; set; }
    }
}