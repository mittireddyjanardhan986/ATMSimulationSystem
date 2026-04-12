// Services/UserService.cs
using ATMSimulationSystem.DTOs.UserDTOs;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using System.Security.Cryptography;
using System.Text;

namespace ATMSimulationSystem.Services
{

    public class UserService : IUserService
    {
        private readonly IUserRepository _repo;

        public UserService(IUserRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<GetUserDTO>> GetAllManagers()
        {
            var users = await _repo.GetAllManagers();
            return users.Select(p => new GetUserDTO()
            {
                UserId = p.UserId,
                Email = p.Email,
                Role = p.Role,
                CreatedAt = p.CreatedAt
            });
        }

        public async Task<(bool Success, int UserId, string Email, Role Role)> AuthenticateAsync(string email, string password)
        {
            var user = await _repo.GetByEmailAsync(email);
            if (user == null) return (false, 0, "", Role.Manager);

            if (password != user.PasswordHash)
                return (false, 0, "", Role.Manager);

            return (true, user.UserId, user.Email, user.Role);
        }

        public async Task CreateUserAsync(string email, string password, Role role)
        {
            var existing = await _repo.GetByEmailAsync(email);
            if (existing != null)
                throw new InvalidOperationException("User already exists.");

            await _repo.AddAsync(new User
            {
                Email = email,
                PasswordHash = password,
                Role = role
            });
        }
    }
}