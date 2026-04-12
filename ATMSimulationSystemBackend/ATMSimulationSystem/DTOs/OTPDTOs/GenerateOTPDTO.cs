using System.ComponentModel.DataAnnotations;
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.OTPDTOs
{
    public class GenerateOTPDTO
    {
        [Required]
        [RegularExpression(@"^\d{10}$")]
        public string number { get; set; }

        public OtpPurpose Purpose { get; set; } = OtpPurpose.Registration;

        public string? CustomerId { get; set; } = null;
        public string? Email { get; set; }
    }
}
