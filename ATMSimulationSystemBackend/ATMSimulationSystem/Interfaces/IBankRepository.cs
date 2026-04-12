using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.Interfaces
{
    public interface IBankRepository
    {
        Task<IEnumerable<Bank>> GetAllAsync();
        Task<Bank?> GetByIdAsync(int id);
        Task<Bank?> GetByIFSCAsync(string ifscCode);
        Task AddAsync(Bank bank);
        Task UpdateAsync(Bank bank);
        Task DeleteAsync(int id);
    }
}