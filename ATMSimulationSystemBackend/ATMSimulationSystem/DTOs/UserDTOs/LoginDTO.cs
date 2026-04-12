// DTOs/UserDTOs/LoginUserDTO.cs
using System.ComponentModel.DataAnnotations;

namespace ATMSimulationSystem.DTOs.UserDTOs
{
    public class LoginDTO
    {
        [Required, EmailAddress]
        public string Email { get; set; } = null!;

        [Required]
        public string Password { get; set; } = null!;
    }
}