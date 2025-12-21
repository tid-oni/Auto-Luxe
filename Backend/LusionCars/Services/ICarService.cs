using LusionCars.Models;

namespace LusionCars.Services;

public interface ICarService
{
    Task<IEnumerable<Car>> GetAllCarsAsync();
    Task<IEnumerable<Car>> GetFeaturedCarsAsync();
    Task<Car?> GetCarByIdAsync(string id);
    Task<Car> CreateCarAsync(Car car);
    Task<Car?> UpdateCarAsync(string id, Car car);
    Task<bool> DeleteCarAsync(string id);
}
