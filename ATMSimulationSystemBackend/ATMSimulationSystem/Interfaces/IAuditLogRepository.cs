// Interfaces/IAuditLogRepository.cs
using ATMSimulationSystem.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Interfaces
{
    public interface IAuditLogRepository
    {
        Task<IEnumerable<AuditLog>> GetByAccountAsync(string accountNumber);
        Task<IEnumerable<AuditLog>> GetAllAsync();
        Task AddAsync(AuditLog log);
    }
}