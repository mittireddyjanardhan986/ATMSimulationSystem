// Models/User.cs
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ATMSimulationSystem.Models
{
    public enum Role
    {
        Admin,
        Manager
    }

    public class User
    {
        [Key]
        public int UserId { get; set; }

        [Required, EmailAddress]
        public string Email { get; set; } = null!;

        [Required]
        public string PasswordHash { get; set; } = null!; // Never store plain text

        [Required]
        public Role Role { get; set; } = Role.Manager;

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}