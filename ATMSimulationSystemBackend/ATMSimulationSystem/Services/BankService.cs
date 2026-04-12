// Services/BankService.cs
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using ATMSimulationSystem.DTOs.BankDTOs; // Make sure this namespace exists
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Services
{
    public class BankService : IBankService
    {
        private readonly IBankRepository _bankRepo;

        public BankService(IBankRepository bankRepo)
        {
            _bankRepo = bankRepo;
        }

        public async Task<IEnumerable<GetAllBankDTO>> GetAllBanksWithDTOAsync()
        {
            var banks = await _bankRepo.GetAllAsync();
            return banks.Select(b => new GetAllBankDTO
            {
                BankId = b.BankId,
                BankName = b.BankName,
                IFSCCode = b.IFSCCode,
                Branch = b.Branch
            });
        }

        public async Task<GetAllBankDTO?> GetBankByIdWithDTOAsync(int id)
        {
            var bank = await _bankRepo.GetByIdAsync(id);
            if (bank == null) return null;

            return new GetAllBankDTO
            {
                BankId = bank.BankId,
                BankName = bank.BankName,
                IFSCCode = bank.IFSCCode,
                Branch = bank.Branch
            };
        }

        public async Task<GetAllBankDTO?> GetBankByIFSCWithDTOAsync(string ifscCode)
        {
            var bank = await _bankRepo.GetByIFSCAsync(ifscCode);
            if (bank == null) return null;

            return new GetAllBankDTO
            {
                BankId = bank.BankId,
                BankName = bank.BankName,
                IFSCCode = bank.IFSCCode,
                Branch = bank.Branch
            };
        }

        public async Task CreateBankWithDTOAsync(CreateBankDTO dto)
        {
            var existing = await _bankRepo.GetByIFSCAsync(dto.IFSCCode);
            if (existing != null)
                throw new InvalidOperationException("A bank with this IFSC code already exists.");
            var bank = new Bank
            {
                BankName = dto.BankName,
                IFSCCode = dto.IFSCCode,
                Branch = dto.Branch
            };

            await _bankRepo.AddAsync(bank);
        }

        public async Task UpdateBankWithDTOAsync(UpdateBankDTO dto)
        {
            var existing = await _bankRepo.GetByIdAsync(dto.BankId);
            if (existing == null)
                throw new KeyNotFoundException("Bank not found.");

            var duplicate = await _bankRepo.GetByIFSCAsync(dto.IFSCCode);
            if (duplicate != null && duplicate.BankId != dto.BankId)
                throw new Exception("Another bank already uses this IFSC code.");

            existing.BankName = dto.BankName;
            existing.IFSCCode = dto.IFSCCode;
            existing.Branch = dto.Branch;

            await _bankRepo.UpdateAsync(existing);
        }

        public async Task DeleteBankAsync(int id)
        {
            await _bankRepo.DeleteAsync(id);
        }
    }
}