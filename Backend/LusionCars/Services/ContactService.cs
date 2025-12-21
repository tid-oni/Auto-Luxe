using LusionCars.Data;
using LusionCars.Models;
using Microsoft.EntityFrameworkCore;

namespace LusionCars.Services
{
    public class ContactService : IContactService
    {
        private readonly ApplicationDbContext _context;

        public ContactService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ContactSubmission> CreateContactSubmissionAsync(ContactSubmissionDto dto)
        {
            var submission = new ContactSubmission
            {
                Name = dto.Name,
                Email = dto.Email,
                Message = dto.Message,
                CreatedAt = DateTime.UtcNow
            };

            _context.ContactSubmissions.Add(submission);
            await _context.SaveChangesAsync();

            return submission;
        }

        public async Task<IEnumerable<ContactSubmission>> GetAllContactSubmissionsAsync()
        {
            return await _context.ContactSubmissions
                .OrderByDescending(c => c.CreatedAt)
                .ToListAsync();
        }

        public async Task<ContactSubmission?> GetContactSubmissionByIdAsync(int id)
        {
            return await _context.ContactSubmissions.FindAsync(id);
        }
    }
}
