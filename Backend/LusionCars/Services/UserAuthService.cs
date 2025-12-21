using System.Security.Cryptography;
using LusionCars.Data;
using LusionCars.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace LusionCars.Services;

public interface IUserAuthService
{
    Task<(User? user, string? token)> SignupAsync(UserSignupRequest request);
    Task<(User? user, string? token)> LoginAsync(UserLoginRequest request);
    void Logout(string token);
    User? ValidateToken(string token);
}

public class UserAuthService : IUserAuthService
{
    private static readonly Dictionary<string, string> ValidTokens = new();
    private readonly ApplicationDbContext _context;
    private readonly PasswordHasher<User> _passwordHasher;

    public UserAuthService(ApplicationDbContext context)
    {
        _context = context;
        _passwordHasher = new PasswordHasher<User>();
    }

    public async Task<(User? user, string? token)> SignupAsync(UserSignupRequest request)
    {
        var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        if (existingUser != null)
        {
            return (null, null);
        }

        var user = new User
        {
            Id = Guid.NewGuid().ToString(),
            Email = request.Email,
            FirstName = request.FirstName,
            LastName = request.LastName,
            AuthProvider = "email",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        user.Password = _passwordHasher.HashPassword(user, request.Password);

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        var token = GenerateToken();
        ValidTokens[token] = user.Id;

        return (user, token);
    }

    public async Task<(User? user, string? token)> LoginAsync(UserLoginRequest request)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        if (user == null)
        {
            return (null, null);
        }

        var result = _passwordHasher.VerifyHashedPassword(user, user.Password, request.Password);
        if (result == PasswordVerificationResult.Failed)
        {
            return (null, null);
        }

        if (result == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.Password = _passwordHasher.HashPassword(user, request.Password);
            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        var token = GenerateToken();
        ValidTokens[token] = user.Id;

        return (user, token);
    }

    public void Logout(string token)
    {
        ValidTokens.Remove(token);
    }

    public User? ValidateToken(string token)
    {
        if (ValidTokens.TryGetValue(token, out var userId))
        {
            return _context.Users.FirstOrDefault(u => u.Id == userId);
        }
        return null;
    }

    private static string GenerateToken()
    {
        var bytes = RandomNumberGenerator.GetBytes(32);
        return Convert.ToHexString(bytes).ToLower();
    }
}
