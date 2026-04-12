// Interfaces/IUserRepository.cs
using ATMSimulationSystem.Models;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Interfaces
{
    public interface IUserRepository
    {
        Task<User?> GetByEmailAsync(string email);
        Task AddAsync(User user);

        Task<IEnumerable<User>> GetAllManagers();
    }
}