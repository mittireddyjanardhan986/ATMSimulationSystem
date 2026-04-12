// Services/IUserService.cs
using ATMSimulationSystem.DTOs.UserDTOs;
using ATMSimulationSystem.Models;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Services
{
    public interface IUserService
    {
        Task<(bool Success, int UserId, string Email, Role Role)> AuthenticateAsync(string email, string password);
        Task CreateUserAsync(string email, string password, Role role);

        Task<IEnumerable<GetUserDTO>> GetAllManagers();
    }
}