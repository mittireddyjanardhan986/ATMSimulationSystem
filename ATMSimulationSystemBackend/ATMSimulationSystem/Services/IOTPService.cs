using ATMSimulationSystem.DTOs.OTPDTOs;

namespace ATMSimulationSystem.Services
{
    public interface IOTPService
    {
        Task<IEnumerable<GetAllOTPWithDTO>> GetOTPs();
        Task GenerateOTPWithDTO(GenerateOTPDTO dto);
        Task<bool> ValidateOTP(ValidateOTPWithDTO vod);
    }
}
