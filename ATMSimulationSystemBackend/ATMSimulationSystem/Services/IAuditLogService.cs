// Services/IAuditLogService.cs
using ATMSimulationSystem.DTOs.AuditLogDTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Services
{
    public interface IAuditLogService
    {
        Task<IEnumerable<GetAuditLogDTO>> GetAllLogsAsync();
        Task<IEnumerable<GetAuditLogDTO>> GetLogsByAccountAsync(string accountNumber);
        Task CreateLogAsync(CreateAuditLogDTO dto);
    }
}