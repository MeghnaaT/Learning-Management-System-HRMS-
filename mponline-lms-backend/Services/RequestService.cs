using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using MongoDB.Driver;
using mponline_lms_backend.Models;

namespace mponline_lms_backend.Services
{
    public class RequestService
    {
        private readonly MongoDbContext _context;
        private readonly EnrollmentService _enrollmentService;

        public RequestService(MongoDbContext context, EnrollmentService enrollmentService)
        {
            _context = context;
            _enrollmentService = enrollmentService;
        }

        public async Task<List<Request>> GetAllRequestsAsync()
        {
            return await _context.Requests.Find(_ => true).ToListAsync();
        }

        public async Task<List<Request>> GetPendingRequestsAsync()
        {
            return await _context.Requests.Find(r => r.Status == "pending").ToListAsync();
        }

        public async Task<List<Request>> GetRequestsByEmployeeIdAsync(string employeeId)
        {
            return await _context.Requests.Find(r => r.EmployeeId == employeeId).ToListAsync();
        }

        public async Task<Request> CreateRequestAsync(string courseId, string employeeId)
        {
            // Check if already requested and pending/approved
            var existingRequest = await _context.Requests
                .Find(r => r.CourseId == courseId && r.EmployeeId == employeeId && (r.Status == "pending" || r.Status == "approved"))
                .FirstOrDefaultAsync();

            if (existingRequest != null)
            {
                throw new Exception($"Course request already exists with status: {existingRequest.Status}");
            }

            // Check if already enrolled
            var existingEnrollment = await _context.Enrollments
                .Find(e => e.CourseId == courseId && e.EmployeeId == employeeId)
                .FirstOrDefaultAsync();

            if (existingEnrollment != null)
            {
                throw new Exception("You are already enrolled in this course");
            }

            var request = new Request
            {
                CourseId = courseId,
                EmployeeId = employeeId,
                Status = "pending",
                RequestedAt = DateTime.UtcNow
            };

            await _context.Requests.InsertOneAsync(request);
            return request;
        }

        public async Task<Request?> ApproveRequestAsync(string requestId, string reviewerUserId)
        {
            var request = await _context.Requests.Find(r => r.Id == requestId).FirstOrDefaultAsync();
            if (request == null) return null;

            if (request.Status != "pending")
            {
                throw new Exception($"Request cannot be approved. Current status: {request.Status}");
            }

            request.Status = "approved";
            request.ReviewedBy = reviewerUserId;
            request.ReviewedAt = DateTime.UtcNow;

            await _context.Requests.ReplaceOneAsync(r => r.Id == requestId, request);

            // Assign course to employee (creates enrollment and progress tracker)
            await _enrollmentService.AssignCourseToEmployeesAsync(
                request.CourseId, 
                new List<string> { request.EmployeeId }, 
                reviewerUserId
            );

            return request;
        }

        public async Task<Request?> RejectRequestAsync(string requestId, string reviewerUserId, string? reason)
        {
            var request = await _context.Requests.Find(r => r.Id == requestId).FirstOrDefaultAsync();
            if (request == null) return null;

            if (request.Status != "pending")
            {
                throw new Exception($"Request cannot be rejected. Current status: {request.Status}");
            }

            request.Status = "rejected";
            request.ReviewedBy = reviewerUserId;
            request.ReviewedAt = DateTime.UtcNow;
            request.RejectionReason = reason;

            await _context.Requests.ReplaceOneAsync(r => r.Id == requestId, request);
            return request;
        }
    }
}
