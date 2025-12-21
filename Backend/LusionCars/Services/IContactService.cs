using LusionCars.Models;

namespace LusionCars.Services
{
    public interface IContactService
    {
        Task<ContactSubmission> CreateContactSubmissionAsync(ContactSubmissionDto dto);
        Task<IEnumerable<ContactSubmission>> GetAllContactSubmissionsAsync();
        Task<ContactSubmission?> GetContactSubmissionByIdAsync(int id);
    }
}
