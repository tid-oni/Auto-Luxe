using Microsoft.EntityFrameworkCore;
using LusionCars.Data;
using LusionCars.Models;

namespace LusionCars.Services;

public class CarService : ICarService
{
    private readonly ApplicationDbContext _context;

    public CarService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Car>> GetAllCarsAsync()
    {
        return await _context.Cars.ToListAsync();
    }

    public async Task<IEnumerable<Car>> GetFeaturedCarsAsync()
    {
        return await _context.Cars.Where(c => c.Featured).ToListAsync();
    }

    public async Task<Car?> GetCarByIdAsync(string id)
    {
        return await _context.Cars.FindAsync(id);
    }

    public async Task<Car> CreateCarAsync(Car car)
    {
        car.Id = Guid.NewGuid().ToString();
        _context.Cars.Add(car);
        await _context.SaveChangesAsync();
        return car;
    }

    public async Task<Car?> UpdateCarAsync(string id, Car updatedCar)
    {
        var car = await _context.Cars.FindAsync(id);
        if (car == null) return null;

        car.Name = updatedCar.Name;
        car.Brand = updatedCar.Brand;
        car.Model = updatedCar.Model;
        car.Year = updatedCar.Year;
        car.PricePerDay = updatedCar.PricePerDay;
        car.Horsepower = updatedCar.Horsepower;
        car.Acceleration = updatedCar.Acceleration;
        car.TopSpeed = updatedCar.TopSpeed;
        car.Transmission = updatedCar.Transmission;
        car.ImageUrl = updatedCar.ImageUrl;
        car.Category = updatedCar.Category;
        car.Available = updatedCar.Available;
        car.Featured = updatedCar.Featured;

        await _context.SaveChangesAsync();
        return car;
    }

    public async Task<bool> DeleteCarAsync(string id)
    {
        var car = await _context.Cars.FindAsync(id);
        if (car == null) return false;

        _context.Cars.Remove(car);
        await _context.SaveChangesAsync();
        return true;
    }
}
