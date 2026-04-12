using System.ComponentModel.DataAnnotations;
using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.DTOs.OTPDTOs
{
    public class ValidateOTPWithDTO
    {
        [Required]
        [StringLength(6, ErrorMessage = "String length must be 6")]
        public string otp { get; set; }
        [Required]
        [StringLength(10, ErrorMessage = "String Length must 10")]
        public string MobileNumber { get; set; }

        [EmailAddress]
        public string Email { get; set; }

        [Required] // ← Add this
        public OtpPurpose Purpose { get; set; }

       public string? custid { get; set; }
    }
}
