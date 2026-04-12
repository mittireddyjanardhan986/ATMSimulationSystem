// Interfaces/ITransactionRepository.cs
using ATMSimulationSystem.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Interfaces
{
    public interface ITransactionRepository
    {
        Task<IEnumerable<Transaction>> GetByAccountAsync(string accountNumber);
        Task<Transaction?> GetByIdAsync(string transactionId);
        Task AddAsync(Transaction transaction);
        Task<IEnumerable<Transaction>> GetTransactions();
    }
}