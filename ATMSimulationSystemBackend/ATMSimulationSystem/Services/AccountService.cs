// Services/AccountService.cs
using ATMSimulationSystem.DTOs.AccountDTOs;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Services
{
    public class AccountService : IAccountService
    {
        private readonly IAccountRepository _accountRepo;
        private readonly IBankRepository bankRepository;
        private readonly ICustomerRepository<Customer> customerRepository;

        public AccountService(IAccountRepository accountRepo,IBankRepository repo,ICustomerRepository<Customer> customerrpo)
        {
            _accountRepo = accountRepo;
            bankRepository=repo;
            customerRepository = customerrpo;
        }

        public async Task<IEnumerable<GetAllAccountDTO>> GetAllAccountsAsync()
        {
            var accounts = await _accountRepo.GetAllAsync();
            return accounts.Select(MapToDTO);
        }

        public async Task<GetAllAccountDTO?> GetAccountByIdAsync(string accountNumber)
        {
            var account = await _accountRepo.GetByIdAsync(accountNumber);
            return account == null ? null : MapToDTO(account);
        }

        public async Task<GetAllAccountDTO?> GetAccountByCustomerAsync(string customerId)
        {
            var account = await _accountRepo.GetByCustomerAsync(customerId);
            return account == null ? null : MapToDTO(account);
        }

        public async Task CreateAccountAsync(CreateAccountDTO dto)
        {
            string accountNumber;
            bool isUnique;

            do
            {
                accountNumber = new Random().Next(100000000, 999999999).ToString("D9") +
                                new Random().Next(11, 99).ToString(); 

                var accounts=await  _accountRepo.GetAllAsync();
                isUnique=accounts.Any(p=>p.AccountNumber==accountNumber);
            }
            while (isUnique);

            var account = new Account
            {
                AccountNumber = accountNumber,
                CustomerId = dto.CustomerId,
                BankId = dto.BankId,
                AccountType = dto.AccountType,
                Balance = dto.Balance,
                Status = AccountStatus.Active,
                CreatedAt = DateTime.Now,
                UpdatedAt = DateTime.Now
            };
            var p = await _accountRepo.GetAllAsync();
            var s = await bankRepository.GetAllAsync();
            var bankname = s.FirstOrDefault(p => p.BankId == dto.BankId)!.BankName;
            var c = await customerRepository.GetAll();
            var name1 = c.FirstOrDefault(p => p.CustomerId == dto.CustomerId)!;
            var customername = name1.FirstName + name1.LastName;
            var q = p.FirstOrDefault(a=>a.CustomerId==dto.CustomerId && a.BankId==dto.BankId && a.AccountType==dto.AccountType);
            if (q != null)
            {
                throw new Exception($"In {bankname} the {customername} already have a Account Type {dto.AccountType.ToString()}");
            }
            await _accountRepo.AddAsync(account);
        }

        public async Task UpdateAccountAsync(UpdateAccountDTO dto)
        {
            var existing = await _accountRepo.GetByIdAsync(dto.AccountNumber);
            if (dto.Balance.HasValue)
                existing.Balance = dto.Balance.Value;
            if(dto.status!=null)
            {
                if (dto.status == AccountStatus.Active)
                {
                    existing.Status = AccountStatus.Active;
                }
                else if (dto.status == AccountStatus.Dormant)
                {
                    existing.Status = AccountStatus.Dormant;
                }
                else if (dto.status == AccountStatus.Frozen)
                {
                    existing.Status = AccountStatus.Frozen;
                }
                else if (dto.status == AccountStatus.Closed)
                {
                    existing.Status = AccountStatus.Closed;
                }
            }
            existing.UpdatedAt = DateTime.Now;
            await _accountRepo.UpdateAsync(existing);
        }

        public async Task DeleteAccountAsync(string accountNumber)
        {
            await _accountRepo.DeleteAsync(accountNumber);
        }

        private static GetAllAccountDTO MapToDTO(Account a) => new()
        {
            AccountNumber = a.AccountNumber,
            CustomerId = a.CustomerId,
            CustomerName = $"{a.Customer.FirstName} {a.Customer.LastName}",
            BankName = a.Bank.BankName,
            AccountType = a.AccountType,
            Status = a.Status.ToString(),
            Balance = a.Balance,
            CreatedAt = a.CreatedAt,
            UpdatedAt = a.UpdatedAt
        };
    }
}