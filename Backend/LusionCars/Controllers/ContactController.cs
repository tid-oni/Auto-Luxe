using Microsoft.AspNetCore.Mvc;
using LusionCars.Models;
using LusionCars.Services;

namespace LusionCars.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ContactController : ControllerBase
    {
        private readonly IContactService _contactService;
        private readonly ILogger<ContactController> _logger;

        public ContactController(IContactService contactService, ILogger<ContactController> logger)
        {
            _contactService = contactService;
            _logger = logger;
        }

        [HttpPost]
        public async Task<IActionResult> CreateContact([FromBody] ContactSubmissionDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                var submission = await _contactService.CreateContactSubmissionAsync(dto);
                _logger.LogInformation("New contact submission from {Name} ({Email})", dto.Name, dto.Email);
                
                return CreatedAtAction(
                    nameof(GetContact), 
                    new { id = submission.Id }, 
                    new { 
                        success = true, 
                        message = "Thank you for your message. We will get back to you soon!",
                        id = submission.Id 
                    }
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating contact submission");
                return StatusCode(500, new { success = false, message = "An error occurred. Please try again." });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetContact(int id)
        {
            var submission = await _contactService.GetContactSubmissionByIdAsync(id);
            
            if (submission == null)
            {
                return NotFound();
            }

            return Ok(submission);
        }

        [HttpGet]
        public async Task<IActionResult> GetAllContacts()
        {
            var submissions = await _contactService.GetAllContactSubmissionsAsync();
            return Ok(submissions);
        }
    }
}
