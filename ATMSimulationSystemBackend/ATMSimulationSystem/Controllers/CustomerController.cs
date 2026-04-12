using ATMSimulationSystem.DTOs.CustomerDTOs;
using ATMSimulationSystem.Models;
using ATMSimulationSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace ATMSimulationSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Manager")]
    public class CustomerController : ControllerBase
    {
        private readonly ICustomerService service;
        public CustomerController(ICustomerService service) {
            this.service = service;
        }
        [HttpGet]
        public async Task<ActionResult> GetAllCustomers()
        {
            var p= await service.GetAllCustomersWithDTO();
            return Ok(p);
        }
        [HttpPost]
        public async Task<ActionResult> CreateCustomer(CreateCustomerDTO dto)
        {
            await service.CreateCustomerWithDTO(dto);
            return Ok();
        }
        [HttpPut("custid")]
        public async Task<ActionResult> UpdateCustomer(string custid,UpdateCustomerDTO dto)
        {
            await service.UpdateCustomerWithDTO(custid,dto);
            return Ok();
        }
        [HttpGet("custid")]
        public async Task<ActionResult<GetAllCustomerDTO>> GetCustomerById(string custid)
        {
            var p=await service.GetCustmerByIdUsingDTO(custid);
            return Ok(p);
        }
        [HttpDelete("custid")]
        public async Task<ActionResult> DeleteCustomer(string cid)
        {
            await service.DeleteCustomerWithDTO(cid);
            return Ok();
        }
    }
}
