// Repositories/AccountRepository.cs
using ATMSimulationSystem.Data;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Repositories
{
    public class AccountRepository : IAccountRepository
    {
        private readonly ATMDbContext _context;

        public AccountRepository(ATMDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Account>> GetAllAsync()
        {
            return await _context.Accounts
                .Include(a => a.Customer)
                .Include(a => a.Bank)
                .Include(a => a.AtmCard)
                .ToListAsync();
        }

        public async Task<Account?> GetByIdAsync(string accountNumber)
        {
            return await _context.Accounts
                .Include(a => a.Customer)
                .Include(a => a.Bank)
                .Include(a => a.AtmCard)
                .FirstOrDefaultAsync(a => a.AccountNumber == accountNumber);
        }

        public async Task<Account?> GetByCustomerAsync(string customerId)
        {
            return await _context.Accounts
                .Include(a => a.Customer)
                .Include(a => a.Bank)
                .Include(a => a.AtmCard)
                .FirstOrDefaultAsync(a => a.CustomerId == customerId);
        }

        public async Task AddAsync(Account account)
        {
            _context.Accounts.Add(account);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Account account)
        {
            _context.Accounts.Update(account);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(string accountNumber)
        {
            var account = await _context.Accounts.FindAsync(accountNumber);
            if (account != null)
            {
                _context.Accounts.Remove(account);
                await _context.SaveChangesAsync();
            }
        }
    }
}