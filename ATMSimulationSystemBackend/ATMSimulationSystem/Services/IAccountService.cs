// Services/IAccountService.cs
using ATMSimulationSystem.DTOs.AccountDTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Services
{
    public interface IAccountService
    {
        Task<IEnumerable<GetAllAccountDTO>> GetAllAccountsAsync();
        Task<GetAllAccountDTO?> GetAccountByIdAsync(string accountNumber);
        Task<GetAllAccountDTO?> GetAccountByCustomerAsync(string customerId);
        Task CreateAccountAsync(CreateAccountDTO dto);
        Task UpdateAccountAsync(UpdateAccountDTO dto);
        Task DeleteAccountAsync(string accountNumber);
    }
}