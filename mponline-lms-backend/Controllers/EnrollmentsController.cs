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
    public class EnrollmentsController : ControllerBase
    {
        private readonly EnrollmentService _enrollmentService;

        public EnrollmentsController(EnrollmentService enrollmentService)
        {
            _enrollmentService = enrollmentService;
        }

        [HttpGet]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> GetAllEnrollments()
        {
            var enrollments = await _enrollmentService.GetAllEnrollmentsAsync();
            return Ok(enrollments);
        }

        [HttpGet("{employeeId}")]
        public async Task<IActionResult> GetEnrollmentsByEmployee(string employeeId)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            // Enforce that employees can only view their own enrollments
            if (userRole == "Employee" && userId != employeeId)
            {
                return Forbid("You can only access your own enrollments.");
            }

            var enrollments = await _enrollmentService.GetEnrollmentsByEmployeeIdAsync(employeeId);
            return Ok(enrollments);
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> AssignCourse([FromBody] AssignCourseRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                var assignedBy = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "System";
                await _enrollmentService.AssignCourseToEmployeesAsync(request.CourseId, request.EmployeeIds, assignedBy);
                return Ok(new { message = "Course assigned successfully to specified employees." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
