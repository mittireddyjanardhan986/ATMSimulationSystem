// Services/ITransactionService.cs
using ATMSimulationSystem.DTOs.TransactionDTOs;
using ATMSimulationSystem.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Services
{
    public interface ITransactionService
    {
        Task<IEnumerable<GetTransactionDTO>> GetTransactionsByAccountAsync(string accountNumber);
        Task<GetTransactionDTO?> GetTransactionByIdAsync(string transactionId);
        Task<(bool Success, string Message, byte[]? PdfBytes, bool OtpSent)> LogTransactionAsync(CreateTransactionDTO dto);
        Task<IEnumerable<GetTransactionDTO>> GetAllTransactionWithDTO();

        // ✅ New methods:
        Task<ATMCard?> GetCardByNumberAsync(string cardNumber);
        Task<byte[]?> GenerateMiniStatementPdfAsync(string accountNumber);
    }
}