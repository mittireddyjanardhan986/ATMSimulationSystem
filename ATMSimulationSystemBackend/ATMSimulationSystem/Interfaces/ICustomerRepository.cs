using ATMSimulationSystem.Models;

namespace ATMSimulationSystem.Interfaces
{
    public interface ICustomerRepository<T> where T : class
    {
        Task<IEnumerable<T>> GetAll();
        Task CreateCustomer(T entity);
        Task UpdateCustomer(T entity);
        Task<Customer> GetCustomerById(string cid);
        Task DeleteCustomer(string cid);  
    }
}
