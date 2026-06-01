using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using mponline_lms_backend.DTOs;
using mponline_lms_backend.Services;

namespace mponline_lms_backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CoursesController : ControllerBase
    {
        private readonly CourseService _courseService;
        private readonly FileStorageService _fileStorageService;

        public CoursesController(CourseService courseService, FileStorageService fileStorageService)
        {
            _courseService = courseService;
            _fileStorageService = fileStorageService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllCourses()
        {
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;
            // Employees only see active courses
            bool activeOnly = userRole == "Employee";
            var courses = await _courseService.GetAllCoursesAsync(activeOnly);
            return Ok(courses);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetCourseById(string id)
        {
            var course = await _courseService.GetCourseByIdAsync(id);
            if (course == null) return NotFound(new { message = "Course not found" });
            return Ok(course);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateCourse(
            [FromForm] string title,
            [FromForm] string description,
            [FromForm] string category,
            IFormFile thumbnail)
        {
            if (string.IsNullOrEmpty(title) || string.IsNullOrEmpty(description) || string.IsNullOrEmpty(category) || thumbnail == null)
            {
                return BadRequest(new { message = "All fields (title, description, category, thumbnail) are required." });
            }

            try
            {
                var adminId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "System";
                var thumbnailUrl = await _fileStorageService.SaveFileAsync(thumbnail);
                
                var request = new CreateCourseRequest
                {
                    Title = title,
                    Description = description,
                    Category = category
                };

                var course = await _courseService.CreateCourseAsync(request, thumbnailUrl, adminId);
                return CreatedAtAction(nameof(GetCourseById), new { id = course.Id }, course);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateCourse(
            string id,
            [FromForm] string title,
            [FromForm] string description,
            [FromForm] string category,
            IFormFile? thumbnail)
        {
            if (string.IsNullOrEmpty(title) || string.IsNullOrEmpty(description) || string.IsNullOrEmpty(category))
            {
                return BadRequest(new { message = "Title, description, and category are required." });
            }

            try
            {
                string? thumbnailUrl = null;
                if (thumbnail != null)
                {
                    thumbnailUrl = await _fileStorageService.SaveFileAsync(thumbnail);
                }

                var request = new CreateCourseRequest
                {
                    Title = title,
                    Description = description,
                    Category = category
                };

                var course = await _courseService.UpdateCourseAsync(id, request, thumbnailUrl);
                if (course == null) return NotFound(new { message = "Course not found" });

                return Ok(course);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteCourse(string id)
        {
            var course = await _courseService.GetCourseByIdAsync(id);
            if (course == null) return NotFound(new { message = "Course not found" });

            // Clean up files locally
            if (!string.IsNullOrEmpty(course.ThumbnailUrl))
            {
                _fileStorageService.DeleteFile(course.ThumbnailUrl);
            }

            foreach (var video in course.Videos)
            {
                _fileStorageService.DeleteFile(video.VideoUrl);
            }

            foreach (var doc in course.Documents)
            {
                _fileStorageService.DeleteFile(doc.FileUrl);
            }

            var result = await _courseService.DeleteCourseAsync(id);
            return Ok(new { message = "Course and associated resources deleted successfully" });
        }

        [HttpPost("{id}/videos")]
        [Authorize(Roles = "Admin")]
        [DisableRequestSizeLimit]
        public async Task<IActionResult> UploadVideo(
            string id,
            [FromForm] string title,
            [FromForm] int order,
            IFormFile video)
        {
            if (string.IsNullOrEmpty(title) || video == null)
            {
                return BadRequest(new { message = "Video title and file are required." });
            }

            try
            {
                var videoUrl = await _fileStorageService.SaveFileAsync(video);
                var course = await _courseService.AddVideoToCourseAsync(id, title, videoUrl, order);
                if (course == null) return NotFound(new { message = "Course not found" });

                return Ok(course);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("{id}/documents")]
        [Authorize(Roles = "Admin")]
        [DisableRequestSizeLimit]
        public async Task<IActionResult> UploadDocument(
            string id,
            [FromForm] string title,
            IFormFile document)
        {
            if (string.IsNullOrEmpty(title) || document == null)
            {
                return BadRequest(new { message = "Document title and file are required." });
            }

            try
            {
                var fileUrl = await _fileStorageService.SaveFileAsync(document);
                var course = await _courseService.AddDocumentToCourseAsync(id, title, fileUrl);
                if (course == null) return NotFound(new { message = "Course not found" });

                return Ok(course);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
