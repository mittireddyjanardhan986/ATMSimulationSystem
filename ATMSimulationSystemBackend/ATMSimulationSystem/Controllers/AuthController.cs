// Controllers/AuthController.cs
using ATMSimulationSystem.DTOs.AuthDTOs;
using ATMSimulationSystem.DTOs.UserDTOs;
using ATMSimulationSystem.Services;
using Microsoft.AspNetCore.Mvc;

namespace ATMSimulationSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IUserService _userService;
        private readonly ITokenService _tokenService;

        public AuthController(IUserService userService, ITokenService tokenService)
        {
            _userService = userService;
            _tokenService = tokenService;
        }

        [HttpPost("login")]
        public async Task<ActionResult<AuthResponseDTO>> Login(LoginDTO dto)
        {
            var (success, userId, email, role) = await _userService.AuthenticateAsync(dto.Email, dto.Password);
            if (!success)
                return Unauthorized("Invalid email or password.");

            var token = _tokenService.GenerateJwtToken(userId, email, role.ToString());

            return Ok(new AuthResponseDTO
            {
                Token = token,
                ExpiresAt = DateTime.Now.AddMinutes(60),
                UserId = userId,
                Email = email,
                Role = role.ToString()
            });
        }
    }
}