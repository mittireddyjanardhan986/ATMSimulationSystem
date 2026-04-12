// DTOs/AuthDTOs/AuthResponseDTO.cs
namespace ATMSimulationSystem.DTOs.AuthDTOs
{
    public class AuthResponseDTO
    {
        public string Token { get; set; } = null!;
        public DateTime ExpiresAt { get; set; }
        public int UserId { get; set; }
        public string Email { get; set; } = null!;
        public string Role { get; set; } = null!;
    }
}