namespace ATMSimulationSystem.DTOs.CustomerDTOs
{
    public class UpdateCustomerDTO
    {
        public string? FirstName { get; set; }

        public string? MiddleName { get; set; }

        public string? LastName { get; set; }

        public string? MobileNumber { get; set; }

        public string? PANNumber { get; set; }
        public string? Email { get; set; }

        public IFormFile? AadhaarFile { get; set; }
        public IFormFile? PANFile { get; set; }
    }
}
