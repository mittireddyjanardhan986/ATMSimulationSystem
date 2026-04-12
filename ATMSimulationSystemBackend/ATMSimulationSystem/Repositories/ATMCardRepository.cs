// Repositories/ATMCardRepository.cs
using ATMSimulationSystem.Data;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Repositories
{
    public class ATMCardRepository : IATMCardRepository
    {
        private readonly ATMDbContext _context;

        public ATMCardRepository(ATMDbContext context)
        {
            _context = context;
        }

        public async Task<ATMCard?> GetByAccountAsync(string accountNumber)
        {
            return await _context.ATMCardes
                .FirstOrDefaultAsync(c => c.AccountNumber == accountNumber);
        }

        public async Task<ATMCard?> GetByCardNumberAsync(string cardNumber)
        {
            return await _context.ATMCardes
                .FirstOrDefaultAsync(c => c.CardNumber==cardNumber);
        }

        public async Task AddAsync(ATMCard card)
        {
            _context.ATMCardes.Add(card);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(ATMCard card)
        {
            _context.ATMCardes.Update(card);
            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<ATMCard>> GetAllAsync()
        {
            return await _context.ATMCardes.ToListAsync();
        }
    }
}