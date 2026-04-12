// Interfaces/IAccountRepository.cs
using ATMSimulationSystem.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Interfaces
{
    public interface IAccountRepository
    {
        Task<IEnumerable<Account>> GetAllAsync();
        Task<Account?> GetByIdAsync(string accountNumber);
        Task<Account?> GetByCustomerAsync(string customerId);
        Task AddAsync(Account account);
        Task UpdateAsync(Account account);
        Task DeleteAsync(string accountNumber);
    }
}
