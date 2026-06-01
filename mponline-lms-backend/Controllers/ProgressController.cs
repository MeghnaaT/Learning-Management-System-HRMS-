using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using mponline_lms_backend.DTOs;
using mponline_lms_backend.Services;

namespace mponline_lms_backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProgressController : ControllerBase
    {
        private readonly ProgressService _progressService;

        public ProgressController(ProgressService progressService)
        {
            _progressService = progressService;
        }

        [HttpGet]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> GetAllProgress()
        {
            var progress = await _progressService.GetAllProgressAsync();
            return Ok(progress);
        }

        [HttpGet("{employeeId}")]
        public async Task<IActionResult> GetEmployeeProgress(string employeeId)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            if (userRole == "Employee" && userId != employeeId)
            {
                return Forbid("You can only access your own progress details.");
            }

            var progress = await _progressService.GetProgressByEmployeeIdAsync(employeeId);
            return Ok(progress);
        }

        [HttpGet("course/{courseId}/employee/{employeeId}")]
        public async Task<IActionResult> GetCourseEmployeeProgress(string courseId, string employeeId)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            if (userRole == "Employee" && userId != employeeId)
            {
                return Forbid("You can only access your own progress details.");
            }

            var progress = await _progressService.GetProgressByCourseAndEmployeeAsync(courseId, employeeId);
            if (progress == null) return NotFound(new { message = "Progress record not found" });

            return Ok(progress);
        }

        [HttpPut("video-complete")]
        [Authorize(Roles = "Employee")]
        public async Task<IActionResult> CompleteVideo([FromBody] VideoCompleteRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var employeeId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(employeeId)) return Unauthorized();

            try
            {
                var progress = await _progressService.MarkVideoWatchedAsync(employeeId, request.CourseId, request.VideoId);
                if (progress == null)
                {
                    return NotFound(new { message = "Enrollment or course progress record not found." });
                }

                return Ok(progress);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
