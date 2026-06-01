using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using MongoDB.Driver;
using mponline_lms_backend.Models;

namespace mponline_lms_backend.Services
{
    public class EnrollmentService
    {
        private readonly MongoDbContext _context;

        public EnrollmentService(MongoDbContext context)
        {
            _context = context;
        }

        public async Task<List<Enrollment>> GetAllEnrollmentsAsync()
        {
            return await _context.Enrollments.Find(_ => true).ToListAsync();
        }

        public async Task<List<Enrollment>> GetEnrollmentsByEmployeeIdAsync(string employeeId)
        {
            return await _context.Enrollments.Find(e => e.EmployeeId == employeeId).ToListAsync();
        }

        public async Task AssignCourseToEmployeesAsync(string courseId, List<string> employeeIds, string assignedByUserId)
        {
            var course = await _context.Courses.Find(c => c.Id == courseId).FirstOrDefaultAsync();
            if (course == null)
            {
                throw new Exception("Course not found");
            }

            foreach (var employeeId in employeeIds)
            {
                var employee = await _context.Users.Find(u => u.Id == employeeId && u.Role == "Employee").FirstOrDefaultAsync();
                if (employee == null) continue;

                // Check if already enrolled
                var existingEnrollment = await _context.Enrollments
                    .Find(e => e.CourseId == courseId && e.EmployeeId == employeeId)
                    .FirstOrDefaultAsync();

                if (existingEnrollment == null)
                {
                    var enrollment = new Enrollment
                    {
                        CourseId = courseId,
                        EmployeeId = employeeId,
                        AssignedBy = assignedByUserId,
                        AssignedAt = DateTime.UtcNow,
                        Status = "assigned"
                    };

                    await _context.Enrollments.InsertOneAsync(enrollment);

                    // Initialize progress tracking
                    var existingProgress = await _context.Progress
                        .Find(p => p.CourseId == courseId && p.EmployeeId == employeeId)
                        .FirstOrDefaultAsync();

                    if (existingProgress == null)
                    {
                        var progress = new Progress
                        {
                            EnrollmentId = enrollment.Id!,
                            EmployeeId = employeeId,
                            CourseId = courseId,
                            TotalVideos = course.Videos.Count,
                            CompletedVideos = 0,
                            RemainingVideos = course.Videos.Count,
                            CompletionPercentage = 0,
                            VideoProgress = course.Videos.Select(v => new VideoProgressItem
                            {
                                VideoId = v.VideoId,
                                IsWatched = false,
                                TestPassed = false
                            }).ToList(),
                            CourseCompleted = false
                        };

                        await _context.Progress.InsertOneAsync(progress);
                    }
                }
            }
        }
    }
}
