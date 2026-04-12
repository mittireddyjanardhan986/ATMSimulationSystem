using NUnit.Framework;
using ATMSimulationSystem.Services;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using ATMSimulationSystem.DTOs.TransactionDTOs;
using Moq;
using System.Threading.Tasks;

namespace ATMSimulationSystem.Tests.Services
{
    [TestFixture]
    public class TransactionServiceTests
    {
        private Mock<ITransactionRepository> _mockRepo;
        private Mock<IAccountRepository> _mockAccountRepo;
        private Mock<IATMCardRepository> _mockCardRepo;
        private Mock<IOTPService> _mockOtpService;
        private Mock<IAuditLogService> _mockAuditLogService;
        private Mock<IEmailService> _mockEmailService;
        private TransactionService _service;

        [SetUp]
        public void Setup()
        {
            _mockRepo = new Mock<ITransactionRepository>();
            _mockAccountRepo = new Mock<IAccountRepository>();
            _mockCardRepo = new Mock<IATMCardRepository>();
            _mockOtpService = new Mock<IOTPService>();
            _mockAuditLogService = new Mock<IAuditLogService>();
            _mockEmailService = new Mock<IEmailService>();

            _service = new TransactionService(
                _mockRepo.Object,
                _mockAccountRepo.Object,
                _mockCardRepo.Object,
                _mockOtpService.Object,
                _mockAuditLogService.Object,
                _mockEmailService.Object);
        }

        [Test]
        public async Task GetTransactionByIdAsync_WithValidId_ReturnsTransactionDTO()
        {
            // Arrange
            var transactionId = "TXN123";
            var expectedTransaction = new Transaction
            {
                TransactionId = transactionId,
                Type = TransactionType.Withdrawal,
                AccountNumber = "ACC123",
                TransferAmount = 1000,
                BalanceAfter = 4000,
                Status = TransactionStatus.Success,
                TransactionDate = DateTime.Now
            };

            _mockRepo.Setup(x => x.GetByIdAsync(transactionId))
                .ReturnsAsync(expectedTransaction);

            // Act
            var result = await _service.GetTransactionByIdAsync(transactionId);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(transactionId, result.TransactionId);
            Assert.AreEqual(TransactionType.Withdrawal, result.Type);
            Assert.AreEqual(1000, result.Amount);
            Assert.AreEqual(4000, result.BalanceAfter);
            Assert.AreEqual(TransactionStatus.Success, result.Status);
        }

        [Test]
        public async Task GetTransactionByIdAsync_WithInvalidId_ReturnsNull()
        {
            // Arrange
            var invalidTransactionId = "INVALID123";

            _mockRepo.Setup(x => x.GetByIdAsync(invalidTransactionId))
                .ReturnsAsync((Transaction)null);

            // Act
            var result = await _service.GetTransactionByIdAsync(invalidTransactionId);

            // Assert
            Assert.IsNull(result);
        }

        [Test]
        public async Task GetTransactionByIdAsync_WithNullId_ReturnsNull()
        {
            // Act
            var result = await _service.GetTransactionByIdAsync(null);

            // Assert
            Assert.IsNull(result);
        }
    }
}