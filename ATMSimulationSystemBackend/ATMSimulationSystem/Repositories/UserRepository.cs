// Repositories/UserRepository.cs
using ATMSimulationSystem.Data;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly ATMDbContext _context;

        public UserRepository(ATMDbContext context)
        {
            _context = context;
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await _context.Users
                .FirstOrDefaultAsync(u => u.Email == email);
        }

        public async Task AddAsync(User user)
        {
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<User>> GetAllManagers()
        {
            return await _context.Users.Where(p=>p.Role.ToString()=="Manager").ToListAsync();
        }
    }
}