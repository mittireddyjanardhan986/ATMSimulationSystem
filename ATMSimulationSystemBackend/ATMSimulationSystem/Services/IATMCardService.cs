// Services/IATMCardService.cs
using ATMSimulationSystem.DTOs.AccountDTOs;
using ATMSimulationSystem.DTOs.ATMCardDTO;
using ATMSimulationSystem.DTOs.ATMCardDTOs;
using ATMSimulationSystem.Models;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Services
{
    public interface IATMCardService
    {
        Task<GetAllATMCardDTO?> GetCardByAccountAsync(string accountNumber);
        Task CreateCardAsync(CreateATMCardDTO dto);
        Task<GetAllATMCardDTO?> GetCardDetails(string cardnumber);
        Task<bool> ValidatePinAsync(string cardNumber, string pin);
        Task ResetPinAttemptsAsync(string cardNumber);
        Task IncrementTransactionCountAsync(string cardNumber);
        Task<IEnumerable<GetAllATMCardDTO>> GetAllCardDetailsAsync();
        Task UpdateATMCardAsync(UpdateATMCardDTO dto);
    }
}