using Microsoft.AspNetCore.Mvc;
using LusionCars.Models;
using LusionCars.Services;

namespace LusionCars.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CarsController : ControllerBase
{
    private readonly ICarService _carService;
    private readonly IAdminAuthService _authService;

    public CarsController(ICarService carService, IAdminAuthService authService)
    {
        _carService = carService;
        _authService = authService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Car>>> GetAllCars()
    {
        var cars = await _carService.GetAllCarsAsync();
        return Ok(cars);
    }

    [HttpGet("featured")]
    public async Task<ActionResult<IEnumerable<Car>>> GetFeaturedCars()
    {
        var cars = await _carService.GetFeaturedCarsAsync();
        return Ok(cars);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Car>> GetCar(string id)
    {
        var car = await _carService.GetCarByIdAsync(id);
        if (car == null) return NotFound(new { error = "Car not found" });
        return Ok(car);
    }

    [HttpPost]
    public async Task<ActionResult<Car>> CreateCar([FromBody] Car car)
    {
        if (!IsAuthenticated()) return Unauthorized(new { error = "Unauthorized" });
        
        var created = await _carService.CreateCarAsync(car);
        return CreatedAtAction(nameof(GetCar), new { id = created.Id }, created);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<Car>> UpdateCar(string id, [FromBody] Car car)
    {
        if (!IsAuthenticated()) return Unauthorized(new { error = "Unauthorized" });
        
        var updated = await _carService.UpdateCarAsync(id, car);
        if (updated == null) return NotFound(new { error = "Car not found" });
        return Ok(updated);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteCar(string id)
    {
        if (!IsAuthenticated()) return Unauthorized(new { error = "Unauthorized" });
        
        var deleted = await _carService.DeleteCarAsync(id);
        if (!deleted) return NotFound(new { error = "Car not found" });
        return NoContent();
    }

    private bool IsAuthenticated()
    {
        var authHeader = Request.Headers["Authorization"].FirstOrDefault();
        if (string.IsNullOrEmpty(authHeader) || !authHeader.StartsWith("Bearer "))
            return false;
        
        var token = authHeader.Substring(7);
        return _authService.ValidateToken(token);
    }
}
