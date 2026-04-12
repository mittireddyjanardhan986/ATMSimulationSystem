using ATMSimulationSystem.DTOs.OTPDTOs;
using ATMSimulationSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace ATMSimulationSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OTPController : ControllerBase
    {
        private readonly IOTPService service;
        public OTPController(IOTPService service)
        {
            this.service = service;
        }
        [HttpGet]
        public async Task<ActionResult> GetAllOTPDetails()
        {
            var p= await service.GetOTPs();
            return Ok(p);
        }
        [Authorize(Roles = "Manager, Admin")]
        [HttpPost("Generate")]
        public async Task<ActionResult<GenerateOTPDTO>> GenerateOTP(GenerateOTPDTO dto)
        {
            await service.GenerateOTPWithDTO(dto);
            return Ok();
        }
        [Authorize(Roles = "Manager, Admin")]
        [HttpPost("Validate")]
        public async Task<ActionResult<bool>> ValiadteOTP(ValidateOTPWithDTO dto)
        {
            bool p=await service.ValidateOTP(dto);
            return Ok(p);
        }
    }
}
