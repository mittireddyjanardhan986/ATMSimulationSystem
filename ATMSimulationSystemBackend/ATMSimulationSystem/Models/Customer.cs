using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace ATMSimulationSystem.Models
{
    [Index(nameof(MobileNumber), IsUnique = true)]
    public class Customer
    {
        [Key]
        public string CustomerId { get; set; } 

        [Required]
        [StringLength(50, MinimumLength = 3, ErrorMessage = "Please enter a valid First Name")]
        public string FirstName { get; set; }

        [StringLength(50)]
        public string? MiddleName { get; set; }

        [Required]
        [StringLength(50, MinimumLength = 3, ErrorMessage = "Please enter a valid Last Name")]
        public string LastName { get; set; }

        [Required]
        [RegularExpression(@"^[6-9]\d{9}$", ErrorMessage = "Invalid mobile number")]
        public string MobileNumber { get; set; }

        [RegularExpression(@"^\d{12}$", ErrorMessage = "Invalid Aadhar number")]
        public string? AadharNumber { get; set; }

        [RegularExpression(@"^[A-Z]{5}[0-9]{4}[A-Z]{1}$", ErrorMessage = "Invalid PAN number")]
        public string? PANNumber { get; set; }

        [EmailAddress]
        [RegularExpression(@"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z]{2,}$")]
        public string? Email { get; set; }

        // Aadhaar file upload info
        public string? AadhaarFileName { get; set; }
        public string? AadhaarContentType { get; set; }

        public byte[]? AadhaarFileData { get; set; }

        public DateTime? AadhaarUploadedAt { get; set; }= DateTime.Now;

        //Pan file upload info
        public string? PANFileName { get; set; }
        public string? PANContentType { get; set; }

        public byte[]? PANFileData { get; set; }

        public DateTime? PANUploadedAt { get; set; } = DateTime.Now;

        // KYC status
        public bool IsKycVerified { get; set; } = false;

        // Timestamps
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public DateTime UpdatedAt { get; set; } = DateTime.Now;

        // Relationships
        public ICollection<Account>? Accounts { get; set; }
    }
}
