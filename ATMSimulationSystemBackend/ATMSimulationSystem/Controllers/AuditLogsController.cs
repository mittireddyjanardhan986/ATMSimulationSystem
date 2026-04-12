// Controllers/AuditLogsController.cs
using ATMSimulationSystem.DTOs.AuditLogDTOs;
using ATMSimulationSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ATMSimulationSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Manager")]
    public class AuditLogsController : ControllerBase
    {
        private readonly IAuditLogService _auditLogService;

        public AuditLogsController(IAuditLogService auditLogService)
        {
            _auditLogService = auditLogService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<GetAuditLogDTO>>> GetAllLogs()
        {
            return Ok(await _auditLogService.GetAllLogsAsync());
        }

        [HttpGet("account/{accountNumber}")]
        public async Task<ActionResult<IEnumerable<GetAuditLogDTO>>> GetLogsByAccount(string accountNumber)
        {
            return Ok(await _auditLogService.GetLogsByAccountAsync(accountNumber));
        }
    }
}