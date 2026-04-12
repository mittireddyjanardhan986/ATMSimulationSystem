// Services/AuditLogService.cs
using ATMSimulationSystem.DTOs.AuditLogDTOs;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Services
{
    public class AuditLogService : IAuditLogService
    {
        private readonly IAuditLogRepository _repo;

        public AuditLogService(IAuditLogRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<GetAuditLogDTO>> GetAllLogsAsync()
        {
            var logs = await _repo.GetAllAsync();
            return logs.Select(MapToDTO);
        }

        public async Task<IEnumerable<GetAuditLogDTO>> GetLogsByAccountAsync(string accountNumber)
        {
            var logs = await _repo.GetByAccountAsync(accountNumber);
            return logs.Select(MapToDTO);
        }

        public async Task CreateLogAsync(CreateAuditLogDTO dto)
        {
            var log = new AuditLog
            {
                AccountNumber = dto.AccountNumber,
                EventType = dto.EventType,
                Description = dto.Description,
                InitiatedBy = dto.InitiatedBy,
                CreatedAt = DateTime.Now // ✅ Use UTC, not DateTime.Now
            };

            await _repo.AddAsync(log);
        }

        private static GetAuditLogDTO MapToDTO(AuditLog l) => new()
        {
            Id = l.Id,
            AccountNumber = l.AccountNumber,
            EventType = l.EventType,
            Description = l.Description,
            CreatedAt = l.CreatedAt,
            InitiatedBy = l.InitiatedBy
        };
    }
}