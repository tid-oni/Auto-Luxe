using Microsoft.AspNetCore.Mvc;
using LusionCars.Models;
using LusionCars.Services;

namespace LusionCars.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IUserAuthService _authService;

    public AuthController(IUserAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("signup")]
    public async Task<IActionResult> Signup([FromBody] UserSignupRequest request)
    {
        if (string.IsNullOrEmpty(request.Email) || string.IsNullOrEmpty(request.Password) || string.IsNullOrEmpty(request.FirstName))
        {
            return BadRequest(new { error = "Email, password, and first name are required" });
        }

        if (request.Password.Length < 6)
        {
            return BadRequest(new { error = "Password must be at least 6 characters" });
        }

        var (user, token) = await _authService.SignupAsync(request);
        if (user == null)
        {
            return BadRequest(new { error = "Email already registered" });
        }

        return Created("", new { 
            user = new UserResponse 
            { 
                Id = user.Id, 
                Email = user.Email, 
                FirstName = user.FirstName, 
                LastName = user.LastName,
                CreatedAt = user.CreatedAt 
            }, 
            token 
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] UserLoginRequest request)
    {
        if (string.IsNullOrEmpty(request.Email) || string.IsNullOrEmpty(request.Password))
        {
            return BadRequest(new { error = "Email and password are required" });
        }

        var (user, token) = await _authService.LoginAsync(request);
        if (user == null)
        {
            return Unauthorized(new { error = "Invalid email or password" });
        }

        return Ok(new { 
            user = new UserResponse 
            { 
                Id = user.Id, 
                Email = user.Email, 
                FirstName = user.FirstName, 
                LastName = user.LastName,
                CreatedAt = user.CreatedAt 
            }, 
            token 
        });
    }

    [HttpPost("logout")]
    public IActionResult Logout()
    {
        var authHeader = Request.Headers.Authorization.ToString();
        if (!string.IsNullOrEmpty(authHeader) && authHeader.StartsWith("Bearer "))
        {
            var token = authHeader[7..];
            _authService.Logout(token);
        }
        return Ok(new { success = true });
    }

    [HttpGet("user")]
    public IActionResult GetUser()
    {
        var authHeader = Request.Headers.Authorization.ToString();
        if (string.IsNullOrEmpty(authHeader) || !authHeader.StartsWith("Bearer "))
        {
            return Unauthorized(new { message = "Unauthorized" });
        }

        var token = authHeader[7..];
        var user = _authService.ValidateToken(token);
        if (user == null)
        {
            return Unauthorized(new { message = "Unauthorized" });
        }

        return Ok(new UserResponse 
        { 
            Id = user.Id, 
            Email = user.Email, 
            FirstName = user.FirstName, 
            LastName = user.LastName,
            ProfileImageUrl = user.ProfileImageUrl,
            CreatedAt = user.CreatedAt 
        });
    }
}
