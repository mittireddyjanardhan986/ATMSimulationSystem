// Interfaces/IATMCardRepository.cs
using ATMSimulationSystem.DTOs.AccountDTOs;
using ATMSimulationSystem.Models;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Interfaces
{
    public interface IATMCardRepository
    {
        Task<ATMCard?> GetByAccountAsync(string accountNumber);
        Task<ATMCard?> GetByCardNumberAsync(string cardNumber);
        Task AddAsync(ATMCard card);
        Task UpdateAsync(ATMCard card);
        Task<IEnumerable<ATMCard>> GetAllAsync();
    }
}