using Microsoft.EntityFrameworkCore;
using WebGallery.Models;

namespace WebGallery.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Comment> Comments => Set<Comment>();
}
