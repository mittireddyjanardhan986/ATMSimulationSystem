// Controllers/AdminController.cs
using ATMSimulationSystem.DTOs.UserDTOs;
using ATMSimulationSystem.Models;
using ATMSimulationSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ATMSimulationSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly IUserService _userService;

        public AdminController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpPost("managers")]
        public async Task<IActionResult> CreateManager([FromBody] CreateUserDTO request)
        {
            await _userService.CreateUserAsync(request.Email, request.Password, Role.Manager);
            return Ok("Manager created successfully.");
        }
        [HttpGet]
        public async Task<ActionResult<IEnumerable<GetUserDTO>>> GetAllMaanger()
        {
            var p = await _userService.GetAllManagers();
            return Ok(p);
        }
    }
}