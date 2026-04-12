using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace ATMSimulationSystem.Models
{
    public enum OtpPurpose
    {
        Registration,
        Login,
        PinChange,
        Transaction,
        ForgotPin
    }
    public class OTPVerification
    {
        [Key]
        public int OtpId { get; set; }

        [Required]
        [RegularExpression(@"^[6-9]\d{9}$", ErrorMessage = "Invalid mobile number.")]
        public string MobileNumber { get; set; }

        [Required]
        [RegularExpression(@"^\d{6}$", ErrorMessage = "OTP must be 6 digits.")]
        public string OTPCode { get; set; }

        [Required]
        public DateTime ExpiryTime { get; set; } = DateTime.Now.AddMinutes(10);

        public bool IsUsed { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        [Required]
        public OtpPurpose Purpose { get; set; } = OtpPurpose.Registration;

        public string? CustomerId { get; set; }

        [ForeignKey(nameof(CustomerId))]
        public virtual Customer? Customer { get; set; }
    }
}
