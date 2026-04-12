// Repositories/TransactionRepository.cs
using ATMSimulationSystem.Data;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Repositories
{
    public class TransactionRepository : ITransactionRepository
    {
        private readonly ATMDbContext _context;

        public TransactionRepository(ATMDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Transaction>> GetByAccountAsync(string accountNumber)
        {
            return await _context.Transactions
                .Where(t => t.AccountNumber == accountNumber)
                .OrderByDescending(t => t.TransactionDate)
                .ToListAsync();
        }

        public async Task<Transaction?> GetByIdAsync(string transactionId)
        {
            return await _context.Transactions
                .FirstOrDefaultAsync(t => t.TransactionId == transactionId);
        }

        public async Task AddAsync(Transaction transaction)
        {
            _context.Transactions.Add(transaction);
            await _context.SaveChangesAsync();
        }
        public async Task<IEnumerable<Transaction>> GetTransactions()
        {
            return await _context.Transactions.ToListAsync();
        }
    }
}