// Controllers/TransactionController.cs
using ATMSimulationSystem.DTOs.TransactionDTOs;
using ATMSimulationSystem.Models;
using ATMSimulationSystem.Services;
using Microsoft.AspNetCore.Mvc;

namespace ATMSimulationSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TransactionController : ControllerBase
    {
        private readonly ITransactionService _transactionService;

        public TransactionController(ITransactionService transactionService)
        {
            _transactionService = transactionService;
        }

        [HttpGet("account/{accountNumber}")]
        public async Task<ActionResult<IEnumerable<GetTransactionDTO>>> GetTransactionsByAccount(string accountNumber)
        {
            var transactions = await _transactionService.GetTransactionsByAccountAsync(accountNumber);
            return Ok(transactions);
        }

        [HttpGet("{transactionId}")]
        public async Task<ActionResult<GetTransactionDTO>> GetTransaction(string transactionId)
        {
            var transaction = await _transactionService.GetTransactionByIdAsync(transactionId);
            if (transaction == null)
                return NotFound();
            return Ok(transaction);
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<GetTransactionDTO>>> GetAllTransaction()
        {
            var transactions = await _transactionService.GetAllTransactionWithDTO();
            return Ok(transactions);
        }

        [HttpPost]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> LogTransaction(CreateTransactionDTO dto)
        {
            var (success, message, _, otpSent) = await _transactionService.LogTransactionAsync(dto);

            if (!success)
                return BadRequest(new { Success = false, Message = message });

            if (otpSent)
                return Ok(new { Success = true, Message = message, OtpSent = true });

            // For MiniStatement: return account number for PDF download
            if (dto.Type == TransactionType.MiniStatement)
            {
                var card = await _transactionService.GetCardByNumberAsync(dto.CardNumber);
                return Ok(new
                {
                    Success = true,
                    Message = message,
                    IsMiniStatement = true,
                    AccountNumber = card?.AccountNumber
                });
            }

            return Ok(new { Success = true, Message = message });
        }

        [HttpGet("ministatement/{accountNumber}")]
        public async Task<IActionResult> GetMiniStatement(string accountNumber)
        {
            var pdfBytes = await _transactionService.GenerateMiniStatementPdfAsync(accountNumber);
            if (pdfBytes == null || pdfBytes.Length == 0)
                return NotFound("No transactions found.");

            return File(pdfBytes, "application/pdf", $"MiniStatement_{accountNumber}.pdf");
        }
    }
}