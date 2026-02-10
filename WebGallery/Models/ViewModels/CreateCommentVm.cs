using System.ComponentModel.DataAnnotations;

namespace WebGallery.Models.ViewModels;

public class CreateCommentVm
{
    [Required]
    [StringLength(60)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(1000)]
    public string Text { get; set; } = string.Empty;
}
