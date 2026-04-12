using System.Net.Http;
using System.Threading.Tasks;

public class SMSService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey = "172e62bc-b7f6-11f0-bdde-0200cd936042";

    public SMSService()
    {
        _httpClient = new HttpClient();
    }

    public async Task SendOtpAsync(string phone, string otp)
    {
        string url = $"https://2factor.in/API/V1/{_apiKey}/SMS/{phone}/{otp}/ATM_OTP_SMS";
        var response = await _httpClient.GetAsync(url);
        response.EnsureSuccessStatusCode();
    }
}
