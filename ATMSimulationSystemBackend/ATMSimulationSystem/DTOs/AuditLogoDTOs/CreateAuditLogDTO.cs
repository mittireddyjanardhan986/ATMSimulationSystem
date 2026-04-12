// DTOs/AuditLogDTOs/CreateAuditLogDTO.cs
using System.ComponentModel.DataAnnotations;
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.AuditLogDTOs
{
    public class CreateAuditLogDTO
    {
        [Required]
        public string AccountNumber { get; set; }

        [Required]
        public AuditEventType EventType { get; set; }

        [Required, MaxLength(500)]
        public string Description { get; set; }

        public InitiatorType InitiatedBy { get; set; } = InitiatorType.System;
    }
}