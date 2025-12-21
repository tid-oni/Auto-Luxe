using System.Security.Cryptography;

namespace LusionCars.Services;

public interface IAdminAuthService
{
    string? ValidateCredentials(string username, string password);
    bool ValidateToken(string token);
    void InvalidateToken(string token);
}

public class AdminAuthService : IAdminAuthService
{
    private static readonly HashSet<string> ValidTokens = new();
    private readonly string _adminUsername;
    private readonly string _adminPassword;

    public AdminAuthService(IConfiguration configuration)
    {
        _adminUsername = configuration["Admin:Username"] ?? "admin";
        _adminPassword = configuration["Admin:Password"] ?? "admin123";
    }

    public string? ValidateCredentials(string username, string password)
    {
        if (username == _adminUsername && password == _adminPassword)
        {
            var token = GenerateToken();
            ValidTokens.Add(token);
            return token;
        }
        return null;
    }

    public bool ValidateToken(string token)
    {
        return ValidTokens.Contains(token);
    }

    public void InvalidateToken(string token)
    {
        ValidTokens.Remove(token);
    }

    private static string GenerateToken()
    {
        var bytes = RandomNumberGenerator.GetBytes(32);
        return Convert.ToHexString(bytes).ToLower();
    }
}
