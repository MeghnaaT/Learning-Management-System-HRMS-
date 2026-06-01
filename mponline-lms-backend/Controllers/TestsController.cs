using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using mponline_lms_backend.DTOs;
using mponline_lms_backend.Models;
using mponline_lms_backend.Services;

namespace mponline_lms_backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TestsController : ControllerBase
    {
        private readonly TestService _testService;

        public TestsController(TestService testService)
        {
            _testService = testService;
        }

        [HttpGet("{videoId}")]
        public async Task<IActionResult> GetTestByVideo(string videoId)
        {
            var test = await _testService.GetTestByVideoIdAsync(videoId);
            if (test == null) return NotFound(new { message = "No test associated with this video." });

            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            // Secure the correct answer: strip CorrectAnswer from questions if user is an Employee
            if (role == "Employee")
            {
                var safeQuestions = test.Questions.Select(q => new Question
                {
                    QuestionId = q.QuestionId,
                    Text = q.Text,
                    Options = q.Options,
                    CorrectAnswer = string.Empty // Clear correct answer
                }).ToList();

                var safeTest = new
                {
                    test.Id,
                    test.VideoId,
                    Questions = safeQuestions,
                    test.PassingScore
                };

                return Ok(safeTest);
            }

            return Ok(test);
        }

        [HttpPost("{testId}/submit")]
        [Authorize(Roles = "Employee")]
        public async Task<IActionResult> SubmitTest(string testId, [FromBody] SubmitTestRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var employeeId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(employeeId)) return Unauthorized();

            try
            {
                var response = await _testService.SubmitAnswersAsync(employeeId, testId, request);
                return Ok(response);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("{videoId}/manage")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ManageTest(string videoId, [FromBody] Test testInput)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                var test = await _testService.CreateOrUpdateTestAsync(videoId, testInput);
                return Ok(test);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
