// Interfaces/IEmailService.cs
using System.Threading.Tasks;

namespace ATMSimulationSystem.Interfaces
{
    public interface IEmailService
    {
        Task SendEmailAsync(string toEmail, string subject, string body);
    }
}