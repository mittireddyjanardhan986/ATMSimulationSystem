using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace ATMSimulationSystem.Models
{
    [Index(nameof(IFSCCode),IsUnique =true)]
    public class Bank
    {
        [Key]
        public int BankId { get; set; }

        [Required]
        [StringLength(100)]
        public string BankName { get; set; }

        [Required]
        [StringLength(10)]
        public string IFSCCode { get; set; }

        public string Branch { get; set; }

        public ICollection<Account> Accounts { get; set; }
    }

}
