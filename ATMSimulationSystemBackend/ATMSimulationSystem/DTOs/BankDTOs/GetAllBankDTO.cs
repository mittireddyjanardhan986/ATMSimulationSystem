// DTOs/BankDTOs/GetAllBankDTO.cs
namespace ATMSimulationSystem.DTOs.BankDTOs
{
    public class GetAllBankDTO
    {
        public int BankId { get; set; }
        public string BankName { get; set; } = null!;
        public string IFSCCode { get; set; } = null!;
        public string? Branch { get; set; }
    }
}