// Repositories/BankRepository.cs
using ATMSimulationSystem.Data;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using Microsoft.EntityFrameworkCore;

namespace ATMSimulationSystem.Repositories
{
    public class BankRepository : IBankRepository
    {
        private readonly ATMDbContext _context;

        public BankRepository(ATMDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Bank>> GetAllAsync()
        {
            return await _context.Banks.ToListAsync();
        }

        public async Task<Bank?> GetByIdAsync(int id)
        {
            return await _context.Banks.FirstOrDefaultAsync(p=>p.BankId==id);
        }

        public async Task<Bank?> GetByIFSCAsync(string ifscCode)
        {
            return await _context.Banks
                .FirstOrDefaultAsync(b => b.IFSCCode == ifscCode);
        }

        public async Task AddAsync(Bank bank)
        {
            _context.Banks.Add(bank);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Bank bank)
        {
            _context.Banks.Update(bank);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var bank = await _context.Banks.FindAsync(id);
            if (bank != null)
            {
                _context.Banks.Remove(bank);
                await _context.SaveChangesAsync();
            }
        }
    }
}