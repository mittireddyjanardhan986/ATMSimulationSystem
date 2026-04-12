using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;
using System.Globalization;
using ATMSimulationSystem.Data;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using Microsoft.EntityFrameworkCore;

namespace ATMSimulationSystem.Repositories
{
    public class CustomerRepository:ICustomerRepository<Customer>
    {
        private readonly ATMDbContext _Context;
        public CustomerRepository(ATMDbContext context) 
        {
            _Context = context;
        }
        public async Task<IEnumerable<Customer>> GetAll()
        {
            return await _Context.Customers.Include(x => x.Accounts).ToListAsync();
        }
        public async Task CreateCustomer(Customer c1)
        {
            await _Context.Customers.AddAsync(c1);
            await _Context.SaveChangesAsync();
        }
        public async Task UpdateCustomer(Customer c1)
        {
            _Context.Customers.Update(c1);
            await _Context.SaveChangesAsync();
        }
        public async Task<Customer> GetCustomerById(string cid)
        {
            var p=await _Context.Customers.FirstOrDefaultAsync(p => p.CustomerId == cid);
            return p != null ? p : null;
        }
        public async Task DeleteCustomer(string cid)
        {
            var p = await _Context.Customers.FirstOrDefaultAsync(p => p.CustomerId == cid);
            _Context.Customers.Remove(p);
            await  _Context.SaveChangesAsync();
        }
    }
}

