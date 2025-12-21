using System.ComponentModel.DataAnnotations;

namespace LusionCars.Models;

public class Car
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();
    
    [Required]
    public string Name { get; set; } = string.Empty;
    
    [Required]
    public string Brand { get; set; } = string.Empty;
    
    [Required]
    public string Model { get; set; } = string.Empty;
    
    public int Year { get; set; } = DateTime.Now.Year;
    
    public int PricePerDay { get; set; } = 500;
    
    public int Horsepower { get; set; } = 500;
    
    public string Acceleration { get; set; } = "3.5s";
    
    public int TopSpeed { get; set; } = 200;
    
    public string Transmission { get; set; } = "Automatic";
    
    public string ImageUrl { get; set; } = string.Empty;
    
    public string Category { get; set; } = "Supercar";
    
    public bool Available { get; set; } = true;
    
    public bool Featured { get; set; } = false;
}
