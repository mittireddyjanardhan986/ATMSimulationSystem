using ATMSimulationSystem.Data;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;
using System.Threading.Tasks;
using System.Text.RegularExpressions;

namespace ATMSimulationSystem.Repositories
{
    public class OTPVerificationRepository : IOTPRepository<OTPVerification>
    {
        private readonly ATMDbContext _context;

        public OTPVerificationRepository(ATMDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<OTPVerification>> GetAll()
        {
            return await _context.OTPs.Include(p => p.Customer).ToListAsync();
        }

        public async Task GenerateOTP(OTPVerification otp)
        {
            await _context.OTPs.AddAsync(otp);
            await _context.SaveChangesAsync();
        }
        public async Task<bool> ValidateOTP(OTPVerification otp)
        {
             _context.OTPs.Update(otp);
            await _context.SaveChangesAsync();
            return true;
        }

    }
}  


