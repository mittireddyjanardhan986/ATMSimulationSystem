using System.Reflection.Emit;
using ATMSimulationSystem.Models;
using Microsoft.EntityFrameworkCore;

namespace ATMSimulationSystem.Data
{
    public class ATMDbContext : DbContext
    {
        public ATMDbContext(DbContextOptions<ATMDbContext> options) : base(options) { }
        public DbSet<Customer> Customers { get; set; }
        public DbSet<Account> Accounts { get; set; }
        public DbSet<ATMCard> ATMCardes { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }
        public DbSet<Bank> Banks { get; set; }
        public DbSet<Transaction> Transactions { get; set; }
        public DbSet<OTPVerification> OTPs { get; set; }
        public DbSet<User> Users { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // ===== Customer =====
            modelBuilder.Entity<Customer>()
                .HasKey(c => c.CustomerId);
            modelBuilder.Entity<Customer>()
                .HasIndex(c => c.MobileNumber)
                .IsUnique();
            modelBuilder.Entity<Customer>()
                .HasMany(c => c.Accounts)
                .WithOne(a => a.Customer)
                .HasForeignKey(a => a.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);

            // ===== Bank =====
            modelBuilder.Entity<Bank>()
                .HasKey(b => b.BankId);
            modelBuilder.Entity<Bank>()
                .HasIndex(b => b.IFSCCode)
                .IsUnique();
            modelBuilder.Entity<Bank>()
                .HasMany(b => b.Accounts)
                .WithOne(a => a.Bank)
                .HasForeignKey(a => a.BankId)
                .OnDelete(DeleteBehavior.Restrict);

            // ===== Transaction =====
            modelBuilder.Entity<Transaction>()
                .HasKey(t => t.TransactionId);
            modelBuilder.Entity<Transaction>()
                .Property(t => t.TransferAmount) // or rename to Amount
                .HasPrecision(18, 2);
            modelBuilder.Entity<Transaction>()
                .Property(t => t.BalanceAfter)
                .HasPrecision(18, 2);
            modelBuilder.Entity<Transaction>()
                .HasOne(t => t.Account)
                .WithMany(a => a.Transactions)
                .HasForeignKey(t => t.AccountNumber)
                .OnDelete(DeleteBehavior.Cascade);


            // ===== AuditLog ===== (FIXED: link to Account)
            modelBuilder.Entity<AuditLog>()
                .HasKey(a => a.Id);
            modelBuilder.Entity<AuditLog>()
                .HasOne(a => a.Account)
                .WithMany()
                .HasForeignKey(a => a.AccountNumber)
                .OnDelete(DeleteBehavior.Cascade);

            // ===== OTPVerification =====
            modelBuilder.Entity<OTPVerification>()
                .HasKey(o => o.OtpId);

            // ===== Account =====
            modelBuilder.Entity<Account>()
                .HasKey(a => a.AccountNumber);
            modelBuilder.Entity<Account>()
                .Property(a => a.Balance)
                .HasPrecision(18, 2);
            modelBuilder.Entity<Account>()
                .HasMany(a => a.Transactions)
                .WithOne(t => t.Account)
                .HasForeignKey(t => t.AccountNumber)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<Account>()
                .HasOne(a => a.AtmCard)
                .WithOne(c => c.Account)
                .HasForeignKey<ATMCard>(c => c.AccountNumber)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<ATMCard>()
                .HasIndex(c => c.AccountNumber)
                .IsUnique();

            modelBuilder.Entity<Account>()
                .HasIndex(a => new { a.CustomerId, a.BankId })
                .IsUnique()
                .HasFilter("[AccountType] = 0") // 0 for Savings
                .HasDatabaseName("IX_UniqueSavingsAccount");

            modelBuilder.Entity<Account>()
                .HasIndex(a => new { a.CustomerId, a.BankId })
                .IsUnique()
                .HasFilter("[AccountType] = 1") // 1 for Current
                .HasDatabaseName("IX_UniqueCurrentAccount");

            // ===== ATMCard =====
            modelBuilder.Entity<ATMCard>()
                .HasKey(c => c.CardId);
            modelBuilder.Entity<ATMCard>()
                .HasIndex(c => c.CardNumber)
                .IsUnique();

            //====Users======
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();
        }
    }
}
