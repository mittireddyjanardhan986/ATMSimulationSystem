// Controllers/AccountsController.cs
using ATMSimulationSystem.DTOs.AccountDTOs;
using ATMSimulationSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ATMSimulationSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
   
    public class AccountsController : ControllerBase
    {
        private readonly IAccountService _accountService;

        public AccountsController(IAccountService accountService)
        {
            _accountService = accountService;
        }
        [Authorize(Roles = "Manager")]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<GetAllAccountDTO>>> GetAccounts()
        {
            return Ok(await _accountService.GetAllAccountsAsync());
        }

        [HttpGet("{accountNumber}")]
        public async Task<ActionResult<GetAllAccountDTO>> GetAccount(string accountNumber)
        {
            var account = await _accountService.GetAccountByIdAsync(accountNumber);
            if (account == null) return NotFound();
            return Ok(account);
        }
        [Authorize(Roles = "Manager")]
        [HttpGet("customer/{customerId}")]
        public async Task<ActionResult<GetAllAccountDTO>> GetAccountByCustomer(string customerId)
        {
            var account = await _accountService.GetAccountByCustomerAsync(customerId);
            if (account == null) return NotFound();
            return Ok(account);
        }
        [Authorize(Roles = "Manager")]
        [HttpPost]
        public async Task<ActionResult> CreateAccount(CreateAccountDTO dto)
        {
            await _accountService.CreateAccountAsync(dto);
            return Ok();
        }
        [Authorize(Roles = "Manager")]
        [HttpPut]
        public async Task<ActionResult> UpdateAccount(UpdateAccountDTO dto)
        {
            await _accountService.UpdateAccountAsync(dto);
            return Ok();
        }
        [Authorize(Roles = "Manager")]
        [HttpDelete("{accountNumber}")]
        public async Task<ActionResult> DeleteAccount(string accountNumber)
        {
            await _accountService.DeleteAccountAsync(accountNumber);
            return Ok(); ;
        }
    }
}