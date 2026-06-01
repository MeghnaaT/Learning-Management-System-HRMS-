using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace mponline_lms_backend.DTOs
{
    public class CreateCourseRequest
    {
        [Required(ErrorMessage = "Title is required")]
        public string Title { get; set; } = string.Empty;

        [Required(ErrorMessage = "Description is required")]
        public string Description { get; set; } = string.Empty;

        [Required(ErrorMessage = "Category is required")]
        public string Category { get; set; } = string.Empty;
    }

    public class CreateVideoRequest
    {
        [Required(ErrorMessage = "Title is required")]
        public string Title { get; set; } = string.Empty;

        [Required(ErrorMessage = "Order is required")]
        public int Order { get; set; }
    }

    public class AssignCourseRequest
    {
        [Required(ErrorMessage = "Course ID is required")]
        public string CourseId { get; set; } = string.Empty;

        [Required(ErrorMessage = "Employee IDs are required")]
        public List<string> EmployeeIds { get; set; } = new List<string>();
    }

    public class CourseRequestDto
    {
        [Required(ErrorMessage = "Course ID is required")]
        public string CourseId { get; set; } = string.Empty;
    }

    public class ReviewRequestDto
    {
        [Required(ErrorMessage = "Status is required")]
        [RegularExpression("^(approved|rejected)$", ErrorMessage = "Status must be approved or rejected")]
        public string Status { get; set; } = string.Empty;

        public string? RejectionReason { get; set; }
    }
}
