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
    public class RequestsController : ControllerBase
    {
        private readonly RequestService _requestService;

        public RequestsController(RequestService requestService)
        {
            _requestService = requestService;
        }

        [HttpGet]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> GetPendingRequests()
        {
            var requests = await _requestService.GetPendingRequestsAsync();
            return Ok(requests);
        }

        [HttpGet("all")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> GetAllRequests()
        {
            var requests = await _requestService.GetAllRequestsAsync();
            return Ok(requests);
        }

        [HttpGet("my-requests")]
        [Authorize(Roles = "Employee")]
        public async Task<IActionResult> GetMyRequests()
        {
            var employeeId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(employeeId)) return Unauthorized();

            var requests = await _requestService.GetRequestsByEmployeeIdAsync(employeeId);
            return Ok(requests);
        }

        [HttpPost]
        [Authorize(Roles = "Employee")]
        public async Task<IActionResult> CreateRequest([FromBody] CourseRequestDto requestDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var employeeId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(employeeId)) return Unauthorized();

            try
            {
                var request = await _requestService.CreateRequestAsync(requestDto.CourseId, employeeId);
                return Ok(request);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{id}/approve")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> ApproveRequest(string id)
        {
            var reviewerId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(reviewerId)) return Unauthorized();

            try
            {
                var request = await _requestService.ApproveRequestAsync(id, reviewerId);
                if (request == null) return NotFound(new { message = "Request not found" });

                return Ok(request);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{id}/reject")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> RejectRequest(string id, [FromBody] ReviewRequestDto reviewDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var reviewerId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(reviewerId)) return Unauthorized();

            try
            {
                var request = await _requestService.RejectRequestAsync(id, reviewerId, reviewDto.RejectionReason);
                if (request == null) return NotFound(new { message = "Request not found" });

                return Ok(request);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
