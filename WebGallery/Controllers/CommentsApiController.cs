using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebGallery.Data;
using WebGallery.Models;

namespace WebGallery.Controllers;

[ApiController]
[Route("api/comments")]
public class CommentsApiController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public CommentsApiController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int limit = 20)
    {
        var take = Math.Clamp(limit, 1, 50);

        var comments = await _context.Comments
            .OrderByDescending(c => c.CreatedAt)
            .Take(take)
            .Select(c => new CommentDto
            {
                Id = c.Id,
                Name = c.Name,
                Text = c.Text,
                CreatedAt = c.CreatedAt
            })
            .ToListAsync();

        return Ok(comments);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCommentRequest request)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        var comment = new Comment
        {
            Name = request.Name.Trim(),
            Text = request.Text.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        _context.Comments.Add(comment);
        await _context.SaveChangesAsync();

        return Ok(new CommentDto
        {
            Id = comment.Id,
            Name = comment.Name,
            Text = comment.Text,
            CreatedAt = comment.CreatedAt
        });
    }

    public class CreateCommentRequest
    {
        [Required]
        [StringLength(60)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [StringLength(1000)]
        public string Text { get; set; } = string.Empty;
    }

    public class CommentDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Text { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
