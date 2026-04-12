using ATMSimulationSystem.DTOs;
using ATMSimulationSystem.DTOs.CustomerDTOs;
using ATMSimulationSystem.DTOs.OTPDTOs;
using ATMSimulationSystem.Interfaces;
using ATMSimulationSystem.Models;
using ATMSimulationSystem.Repositories;

namespace ATMSimulationSystem.Services
{
    public class CustomerService:ICustomerService
    {
        private readonly ICustomerRepository<Customer> repo;
        private readonly IOTPRepository<OTPVerification> otprepo;
        private readonly SMSService _sms;
        private readonly IOTPService service;
      
        public CustomerService(ICustomerRepository<Customer> repo, IOTPRepository<OTPVerification> otprepo,SMSService sms1,IOTPService service)
        {
            this.repo = repo;
            this.otprepo = otprepo;
            this._sms = sms1;
            this.service = service;
        }
        public async Task<IEnumerable<GetAllCustomerDTO>> GetAllCustomersWithDTO()
        {
            var cos= await repo.GetAll();
            return cos.Select(p => new GetAllCustomerDTO()
            {
                CustomerId = p.CustomerId,
                FirstName = p.FirstName,
                MiddleName = p.MiddleName,
                LastName = p.LastName,
                MobileNumber = p.MobileNumber,
                AadharNumber=p.AadharNumber,
                PANNumber=p.PANNumber,
                Email=p.Email,
                IsKycVerified=p.IsKycVerified,
                CreatedAt=p.CreatedAt,
                UpdatedAt=p.UpdatedAt,
                Accounts=p.Accounts.Select(p=> new Account()
                {
                    AccountNumber= p.AccountNumber,
                    AccountType=p.AccountType,
                    Balance=p.Balance,
                    BankId=p.BankId, 
                    CreatedAt=p.CreatedAt,
                    UpdatedAt=p.UpdatedAt
                }).ToList(),
            });
        }
        
        public async Task CreateCustomerWithDTO(CreateCustomerDTO dto)
        {
            ValidateFile(dto.AadhaarFile, "Aadhaar", new[] { "image/jpeg", "image/png", "application/pdf" });
            if(dto.AadhaarFile==null)
            {
                throw new Exception("Aadhaar File is Required");
            }
            if(dto.PANFile!=null)
            {
                ValidateFile(dto.PANFile, "PAN", new[] { "image/jpeg", "image/png", "application/pdf" });
            }
            
            // Generate CustomerId
            string customerId;
            bool exists;
            do
            {
                customerId = "CUST" + new Random().Next(100001, 999999);
                var cos = await repo.GetAll();
                exists=cos.Any(p=>p.CustomerId == customerId);
                Console.WriteLine("Customer ID Exists:"+exists);
            } while (exists);
            var now1=DateTime.Now;
            bool exists1=false;
            if(dto.AadhaarFile!=null)
            {
                exists1 = true;
            }
            var customer = new Customer
            {
                CustomerId = customerId,
                FirstName = dto.FirstName,
                MiddleName = dto.MiddleName,
                LastName = dto.LastName,
                MobileNumber = dto.MobileNumber,
                AadharNumber = dto.AadharNumber,
                PANNumber = dto.PANNumber,
                Email = dto.Email,
                CreatedAt = now1,
                UpdatedAt = now1,
                IsKycVerified = exists1,
            };
            if(dto.AadhaarFile!=null)
            {
                customer.AadhaarFileName=dto.AadhaarFile.FileName;
                customer.AadhaarContentType = dto.AadhaarFile.ContentType;
                customer.AadhaarFileData=await ReadFileAsync(dto.AadhaarFile);
                customer.AadhaarUploadedAt = now1;
            }
            if (dto.PANFile != null)
            {
                customer.PANFileName=dto.PANFile.FileName;
                customer.PANContentType= dto.PANFile.ContentType;
                customer.PANFileData=await ReadFileAsync(dto.PANFile);
                customer.PANUploadedAt = now1;  
            }
            await repo.CreateCustomer(customer);
        }
        public async Task UpdateCustomerWithDTO(string custid, UpdateCustomerDTO dto)
        {
            // Validate incoming file attachments if present
            if (dto.AadhaarFile != null)
            {
                ValidateFile(dto.AadhaarFile, "Aadhaar", new[] { "image/jpeg", "image/png", "application/pdf" });
            }
            if (dto.PANFile != null)
            {
                ValidateFile(dto.PANFile, "PAN", new[] { "image/jpeg", "image/png", "application/pdf" });
            }

            // Fetch the existing customer to update
            var allCustomers = await repo.GetAll();
            var existingCustomer = allCustomers.FirstOrDefault(c => c.CustomerId == custid);

            if (existingCustomer == null)
                throw new ArgumentException("Customer not found.");

            // Determine if the mobile number is being changed
            bool isMobileChanged = existingCustomer.MobileNumber != dto.MobileNumber;

            if (isMobileChanged)
            {
                // Check if the new mobile number is already used by *another* customer
                bool mobileExists = allCustomers.Any(c =>
                    c.MobileNumber == dto.MobileNumber &&
                    c.CustomerId != custid); 

                if (mobileExists)
                    throw new InvalidOperationException("Mobile number already in use by another customer.");

                
                var allOtps = await service.GetOTPs(); 
                bool isVerified = allOtps.Any(p =>
                    p.MobileNumber == dto.MobileNumber && 
                    p.IsUsed == true &&                 
                    p.Purpose == OtpPurpose.Registration.ToString() && 
                    p.CustomerId == custid               
                );

                if (!isVerified)
                {
                    var gdto = new GenerateOTPDTO()
                    {
                        number = dto.MobileNumber,
                        Purpose = OtpPurpose.Registration, 
                        CustomerId = custid
                    };
                    await service.GenerateOTPWithDTO(gdto);
                    throw new InvalidOperationException("OTP sent to new mobile number. Please verify it before updating.");
                }
                else
                {
                    Console.WriteLine("New mobile number is already verified for this customer.");
                    
                }
            }
            if (!string.IsNullOrWhiteSpace(dto.FirstName))
                existingCustomer.FirstName = dto.FirstName;

            if (!string.IsNullOrWhiteSpace(dto.MiddleName))
                existingCustomer.MiddleName = dto.MiddleName;

            if (!string.IsNullOrWhiteSpace(dto.LastName))
                existingCustomer.LastName = dto.LastName;

            if (!string.IsNullOrWhiteSpace(dto.Email))
                existingCustomer.Email = dto.Email;

            if (!string.IsNullOrWhiteSpace(dto.PANNumber))
                existingCustomer.PANNumber = dto.PANNumber;

            if (isMobileChanged)
            {
                existingCustomer.MobileNumber = dto.MobileNumber; 
            }
            if (dto.AadhaarFile != null)
            {
                existingCustomer.AadhaarFileData = await ReadFileAsync(dto.AadhaarFile);
                existingCustomer.AadhaarFileName = dto.AadhaarFile.FileName;
                existingCustomer.AadhaarContentType = dto.AadhaarFile.ContentType;
                existingCustomer.AadhaarUploadedAt = DateTime.Now; 
            }

            if (dto.PANFile != null)
            {
                existingCustomer.PANFileData = await ReadFileAsync(dto.PANFile);
                existingCustomer.PANFileName = dto.PANFile.FileName;
                existingCustomer.PANContentType = dto.PANFile.ContentType;
                existingCustomer.PANUploadedAt = DateTime.Now; 
            }
            existingCustomer.UpdatedAt = DateTime.Now;

            await repo.UpdateCustomer(existingCustomer); 
        }
        public async Task<GetAllCustomerDTO> GetCustmerByIdUsingDTO(string custid)
        {
            var cos = await repo.GetCustomerById(custid);
            return new GetAllCustomerDTO()
            {
                CustomerId = cos.CustomerId,
                FirstName = cos.FirstName,
                MiddleName = cos.MiddleName,
                LastName =cos.LastName,
                MobileNumber = cos.MobileNumber,
                AadharNumber = cos.AadharNumber,
                PANNumber = cos.PANNumber,
                Email = cos.Email,
                IsKycVerified = cos.IsKycVerified,
                CreatedAt = cos.CreatedAt,
                UpdatedAt = cos.UpdatedAt,
                Accounts = cos.Accounts
            };
        }
        public async Task DeleteCustomerWithDTO(string customerid)
        {
            await repo.DeleteCustomer(customerid);
        }
        private void ValidateFile(IFormFile? file, string docType, string[] allowedTypes)
        {
            if (file == null)
            {
                return;
            }
            const long maxFileSize = 5 * 1024 * 1024;
            if (file.Length > maxFileSize)
            {
                throw new ArgumentException($"{docType} file size is greater than 5MB");
            }
            if (file.Length == 0)
            {
                throw new ArgumentException($"{docType} File is Empty");
            }
            if(!allowedTypes.Contains(file.ContentType,StringComparer.OrdinalIgnoreCase))
            {
                throw new ArgumentException($"{docType} must be JPEG,PNG or Pdf");
            }
        }
        private async Task<byte[]> ReadFileAsync(IFormFile file)
        {
            using var memoryStream=new MemoryStream();
            await file.CopyToAsync(memoryStream);
            return memoryStream.ToArray();
        }
    }
}





