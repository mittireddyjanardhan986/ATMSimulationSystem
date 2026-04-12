// Repositories/AuditLogRepository.cs
using ATMSimulationSystem.Data;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Repositories
{
    public class AuditLogRepository : IAuditLogRepository
    {
        private readonly ATMDbContext _context;

        public AuditLogRepository(ATMDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<AuditLog>> GetAllAsync()
        {
            return await _context.AuditLogs
                .Include(a => a.Account)
                .ToListAsync();
        }

        public async Task<IEnumerable<AuditLog>> GetByAccountAsync(string accountNumber)
        {
            return await _context.AuditLogs
                .Where(a => a.AccountNumber == accountNumber)
                .OrderByDescending(a => a.CreatedAt)
                .ToListAsync();
        }

        public async Task AddAsync(AuditLog log)
        {
            _context.AuditLogs.Add(log);
            await _context.SaveChangesAsync();
        }
    }
}