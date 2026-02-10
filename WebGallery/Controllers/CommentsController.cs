using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebGallery.Data;
using WebGallery.Models;
using WebGallery.Models.ViewModels;

namespace WebGallery.Controllers;

public class CommentsController : Controller
{
    private readonly ApplicationDbContext _context;

    public CommentsController(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IActionResult> Index()
    {
        var comments = await _context.Comments
            .OrderByDescending(c => c.CreatedAt)
            .Take(20)
            .ToListAsync();

        return View(comments);
    }

    public IActionResult Create()
    {
        return View(new CreateCommentVm());
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Create(CreateCommentVm vm)
    {
        if (!ModelState.IsValid)
        {
            return View(vm);
        }

        var comment = new Comment
        {
            Name = vm.Name,
            Text = vm.Text,
            CreatedAt = DateTime.UtcNow
        };

        _context.Comments.Add(comment);
        await _context.SaveChangesAsync();

        return RedirectToAction(nameof(Index));
    }

}
