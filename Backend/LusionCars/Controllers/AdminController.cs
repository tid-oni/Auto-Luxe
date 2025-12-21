using Microsoft.AspNetCore.Mvc;
using LusionCars.Models;
using LusionCars.Services;

namespace LusionCars.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AdminController : ControllerBase
{
    private readonly IAdminAuthService _authService;

    public AdminController(IAdminAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("login")]
    public ActionResult<AdminLoginResponse> Login([FromBody] AdminLoginRequest request)
    {
        var token = _authService.ValidateCredentials(request.Username, request.Password);
        
        if (token == null)
        {
            return Unauthorized(new AdminLoginResponse { Success = false, Error = "Invalid credentials" });
        }

        return Ok(new AdminLoginResponse { Success = true, Token = token });
    }

    [HttpPost("logout")]
    public ActionResult Logout()
    {
        var authHeader = Request.Headers["Authorization"].FirstOrDefault();
        if (!string.IsNullOrEmpty(authHeader) && authHeader.StartsWith("Bearer "))
        {
            var token = authHeader.Substring(7);
            _authService.InvalidateToken(token);
        }
        return Ok(new { success = true });
    }

    [HttpGet("verify")]
    public ActionResult Verify()
    {
        var authHeader = Request.Headers["Authorization"].FirstOrDefault();
        if (string.IsNullOrEmpty(authHeader) || !authHeader.StartsWith("Bearer "))
        {
            return Unauthorized(new { error = "Unauthorized" });
        }

        var token = authHeader.Substring(7);
        if (!_authService.ValidateToken(token))
        {
            return Unauthorized(new { error = "Invalid token" });
        }

        return Ok(new { valid = true });
    }
}
