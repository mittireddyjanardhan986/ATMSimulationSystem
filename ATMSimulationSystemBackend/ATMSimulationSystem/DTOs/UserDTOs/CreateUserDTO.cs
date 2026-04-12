// DTOs/UserDTOs/CreateUserDTO.cs
using System.ComponentModel.DataAnnotations;
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.UserDTOs
{
    public class CreateUserDTO
    {
        [Required, EmailAddress]
        public string Email { get; set; } = null!;

        [Required, MinLength(6)]
        public string Password { get; set; } = null!;

        [Required]
        public Role Role { get; set; } = Role.Manager;
    }
}