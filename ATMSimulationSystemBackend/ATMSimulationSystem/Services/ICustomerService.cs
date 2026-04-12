using ATMSimulationSystem.DTOs.CustomerDTOs;

namespace ATMSimulationSystem.Services
{
    public interface ICustomerService
    {
        Task<IEnumerable<GetAllCustomerDTO>> GetAllCustomersWithDTO();
        Task CreateCustomerWithDTO(CreateCustomerDTO dto);
        Task UpdateCustomerWithDTO(string custid,UpdateCustomerDTO dto);
        Task<GetAllCustomerDTO> GetCustmerByIdUsingDTO(string custid);
        Task DeleteCustomerWithDTO(string customerid);
    }
}
