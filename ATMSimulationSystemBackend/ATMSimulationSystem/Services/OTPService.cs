using System.Numerics;
using System.Text.RegularExpressions;
using ATMSimulationSystem.DTOs.OTPDTOs;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using Microsoft.EntityFrameworkCore;
using Org.BouncyCastle.Asn1.X509;
using static System.Net.WebRequestMethods;

namespace ATMSimulationSystem.Services
{
    public class OTPService:IOTPService
    {
        private readonly IOTPRepository<OTPVerification> repo;
        private readonly SMSService _smsService;
        private readonly IEmailService _emailService;
        private readonly IAccountRepository _accountRepo;
        private readonly ICustomerRepository<Customer> _customerrepo;
        public OTPService(IOTPRepository<OTPVerification> repo,SMSService _smsService, IEmailService emailService,
    IAccountRepository accountRepo, ICustomerRepository<Customer> customerrepo)
        {
            this.repo = repo;
            this._smsService = _smsService;
            _emailService = emailService;
            _accountRepo = accountRepo;
            _customerrepo = customerrepo;
        }
        public async Task<IEnumerable<GetAllOTPWithDTO>> GetOTPs()
        {
            var otp = await repo.GetAll();
            return otp.Select(o => new GetAllOTPWithDTO()
            {
                OtpId = o.OtpId,
                MobileNumber= o.MobileNumber,
                OTPCode = o.OTPCode,
                ExpiryTime = o.ExpiryTime,
                IsUsed = o.IsUsed,
                CreatedAt=o.CreatedAt,
                CustomerId = o.CustomerId,
                Purpose =o.Purpose.ToString(),
            });
        }
        public async Task GenerateOTPWithDTO(GenerateOTPDTO dto)
        {
            if (string.IsNullOrWhiteSpace(dto.number) || !Regex.IsMatch(dto.number, @"^[6-9]\d{9}$"))
                throw new ArgumentException("Invalid mobile number.");
            var otps = await repo.GetAll();
            var recentOtps=otps.Count(o => o.MobileNumber == dto.number
                                 && o.CreatedAt > DateTime.Now.AddMinutes(-10)
                                 && !o.IsUsed);
            if (recentOtps >= 3)
                throw new InvalidOperationException("Too many OTP requests. Please try again later.");
            string otp;
            bool exists;
            do
            {
                otp = new Random().Next(100000, 999999).ToString();
                exists = otps.Any(p => p.OTPCode == otp && p.ExpiryTime > DateTime.Now && !p.IsUsed);
            }
            while (exists);

            var otpEntity = new OTPVerification()
            {
                MobileNumber = dto.number,
                ExpiryTime = DateTime.Now.AddMinutes(10),
                OTPCode = otp,
                IsUsed = false,
                Purpose = dto.Purpose,
                CustomerId = dto.CustomerId,
            };
            var otpBody = $@"
                    <h2>Secure OTP from ATM Simulation System</h2>
                    <p>Hello,</p>
                    <p>Your One-Time Password (OTP) for ATM verification is:</p>
                    <h3 style='color: #1a73e8;'>{otp}</h3>
                    <p>This OTP is valid for <strong>10 minutes</strong> and can be used only once.</p>
                    <p><em>If you did not request this OTP, please contact support immediately.</em></p>
                    <hr>
                    <p>Thank you for using ATM Simulation System.<br>
                    — The ATM Team</p>
                   ";
            // ✅ Send OTP using 2Factor
            await _smsService.SendOtpAsync(dto.number, otp);
            if(dto.Email != null)
            {
                await _emailService.SendEmailAsync(
                        dto.Email,
                        "ATM OTP Alert",
                        otpBody
                    );
            }
            await repo.GenerateOTP(otpEntity);
        }
        public async Task<bool> ValidateOTP(ValidateOTPWithDTO vod)
        {
            string otp1 = vod.otp;
            string number = vod.MobileNumber;
            var otpRecord = await repo.GetAll();
            var otp = otpRecord
            .Where(p =>
                p.MobileNumber == number &&
                p.Purpose == vod.Purpose &&
                p.CustomerId == vod.custid)
             .OrderByDescending(p => p.CreatedAt)
             .FirstOrDefault();
             Console.WriteLine("OTP Verifiaction");
            if(otp==null)
            {
                throw new Exception("Either Mobile Number or Purpose is not correct");
            }
            if (otpRecord == null)
            {
                throw new Exception("OTP not found for this number.");
            }

            if (otp.ExpiryTime <= DateTime.Now)
            {
                throw new Exception("OTP has expired. Please request a new one.");
            }

            if (otp.IsUsed)
            {
                throw new Exception("OTP already used. Request a new OTP.");
            }

            if (otp1 == otp.OTPCode)
            {
                otp.IsUsed = true;
                Console.WriteLine("OTP verified successfully!");
            }
            else
            {
                throw new Exception("Invalid OTP entered.");
            }
            if(vod.Email!=null)
            {
                var pinChangeBody = $@"
                    <h2>OTP Verified Successfully</h2>
                    <p><em>For security, never share your PIN with anyone.</em></p>
                    <hr>
                    <p>Thank you for using ATM Simulation System.<br>
                    — The ATM Team</p>
                    ";
                await _emailService.SendEmailAsync(
                    vod.Email,
                    "ATM OTP Alert",
                    pinChangeBody
                );
            }
            await repo.ValidateOTP(otp);
            return true;
        }
    }
}