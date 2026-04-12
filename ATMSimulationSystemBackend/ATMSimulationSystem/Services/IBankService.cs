// Services/IBankService.cs
using ATMSimulationSystem.DTOs.BankDTOs;

namespace ATMSimulationSystem.Services
{
    public interface IBankService
    {
        Task<IEnumerable<GetAllBankDTO>> GetAllBanksWithDTOAsync();
        Task<GetAllBankDTO?> GetBankByIdWithDTOAsync(int id);
        Task<GetAllBankDTO?> GetBankByIFSCWithDTOAsync(string ifscCode);
        Task CreateBankWithDTOAsync(CreateBankDTO dto);
        Task UpdateBankWithDTOAsync(UpdateBankDTO dto);
        Task DeleteBankAsync(int id);
    }
}