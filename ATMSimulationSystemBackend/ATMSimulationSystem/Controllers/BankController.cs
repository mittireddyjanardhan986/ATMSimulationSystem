using ATMSimulationSystem.DTOs.BankDTOs;
using ATMSimulationSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ATMSimulationSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    
    public class BanksController : ControllerBase
    {
        private readonly IBankService _bankService;

        public BanksController(IBankService bankService)
        {
            _bankService = bankService;
        }
        [Authorize(Roles = "Admin,Manager")]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<GetAllBankDTO>>> GetBanks()
        {
            var banks = await _bankService.GetAllBanksWithDTOAsync();
            return Ok(banks);
        }
        [Authorize(Roles = "Admin,Manager")]
        [HttpGet("{id:int}")]
        public async Task<ActionResult<GetAllBankDTO>> GetBank(int id)
        {
            var bank = await _bankService.GetBankByIdWithDTOAsync(id);
            if (bank == null)
                return NotFound($"Bank with ID {id} not found.");
            return Ok(bank);
        }
        [Authorize(Roles = "Admin,Manager")]
        [HttpGet("ifsc/{ifscCode}")]
        public async Task<ActionResult<GetAllBankDTO>> GetBankByIFSC(string ifscCode)
        {
            var bank = await _bankService.GetBankByIFSCWithDTOAsync(ifscCode);
            if (bank == null)
                return NotFound($"Bank with IFSC '{ifscCode}' not found.");
            return Ok(bank);
        }
        [Authorize(Roles = "Admin")]

        [HttpPost]
        public async Task<ActionResult> CreateBank(CreateBankDTO dto)
        {
            try
            {
                await _bankService.CreateBankWithDTOAsync(dto);
                return Ok(); 
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "An unexpected server error occurred." });
            }
        }
        [Authorize(Roles = "Admin")]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateBank(int id, UpdateBankDTO dto)
        {
            if (id != dto.BankId)
                return BadRequest("Bank ID in URL does not match ID in body.");

            await _bankService.UpdateBankWithDTOAsync(dto);
            return NoContent();
        }
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteBank(int id)
        {
            await _bankService.DeleteBankAsync(id);
            return NoContent();
        }
    }
}