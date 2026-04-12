using ATMSimulationSystem.Models;
using System.ComponentModel.DataAnnotations;

namespace ATMSimulationSystem.DTOs.OTPDTOs
{
    public class GetAllOTPWithDTO
    {
        public int OtpId { get; set; } // e.g. "OTP12345"
        public string MobileNumber { get; set; }
        [EmailAddress]
        public string Email { get; set; }
        public string OTPCode { get; set; } // 6-digit OTP
        public DateTime ExpiryTime { get; set; }
        public bool IsUsed { get; set; }
        public DateTime CreatedAt { get; set; }
        public string? CustomerId { get; set; }
        public string Purpose { get; set; }
    }
}
