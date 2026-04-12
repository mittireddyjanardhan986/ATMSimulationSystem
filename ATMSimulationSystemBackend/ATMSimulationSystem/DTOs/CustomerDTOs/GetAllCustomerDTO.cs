using ATMSimulationSystem.Models;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace ATMSimulationSystem.DTOs.CustomerDTOs
{
    public class GetAllCustomerDTO
    {
        public string CustomerId { get; set; }
        public string FirstName { get; set; }
        public string MiddleName { get; set; }
        public string LastName { get; set; }
        public string MobileNumber { get; set; }
        public string AadharNumber { get; set; }
        public string? Email { get; set; }

        public string PANNumber { get; set; }

        public bool IsKycVerified { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        public IEnumerable<Account> Accounts { get; set; }
    }
}
