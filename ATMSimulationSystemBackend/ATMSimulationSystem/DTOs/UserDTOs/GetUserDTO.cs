// DTOs/UserDTOs/GetUserDTO.cs
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.UserDTOs
{
    public class GetUserDTO
    {
        public int UserId { get; set; }
        public string Email { get; set; } = null!;
        public Role Role { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}