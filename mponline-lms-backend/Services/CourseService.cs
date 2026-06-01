using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using MongoDB.Driver;
using mponline_lms_backend.DTOs;
using mponline_lms_backend.Models;

namespace mponline_lms_backend.Services
{
    public class CourseService
    {
        private readonly MongoDbContext _context;

        public CourseService(MongoDbContext context)
        {
            _context = context;
        }

        public async Task<List<Course>> GetAllCoursesAsync(bool activeOnly = false)
        {
            if (activeOnly)
            {
                return await _context.Courses.Find(c => c.IsActive).ToListAsync();
            }
            return await _context.Courses.Find(_ => true).ToListAsync();
        }

        public async Task<Course?> GetCourseByIdAsync(string id)
        {
            return await _context.Courses.Find(c => c.Id == id).FirstOrDefaultAsync();
        }

        public async Task<Course> CreateCourseAsync(CreateCourseRequest request, string thumbnailUrl, string adminId)
        {
            var course = new Course
            {
                Title = request.Title,
                Description = request.Description,
                Category = request.Category,
                ThumbnailUrl = thumbnailUrl,
                CreatedByAdminId = adminId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
                IsActive = true,
                Videos = new List<Video>(),
                Documents = new List<Document>()
            };

            await _context.Courses.InsertOneAsync(course);
            return course;
        }

        public async Task<Course?> UpdateCourseAsync(string id, CreateCourseRequest request, string? thumbnailUrl)
        {
            var course = await GetCourseByIdAsync(id);
            if (course == null) return null;

            course.Title = request.Title;
            course.Description = request.Description;
            course.Category = request.Category;
            course.UpdatedAt = DateTime.UtcNow;

            if (!string.IsNullOrEmpty(thumbnailUrl))
            {
                course.ThumbnailUrl = thumbnailUrl;
            }

            await _context.Courses.ReplaceOneAsync(c => c.Id == id, course);
            return course;
        }

        public async Task<Course?> AddVideoToCourseAsync(string courseId, string title, string videoUrl, int order)
        {
            var course = await GetCourseByIdAsync(courseId);
            if (course == null) return null;

            var video = new Video
            {
                VideoId = Guid.NewGuid().ToString(),
                Title = title,
                VideoUrl = videoUrl,
                Order = order,
                TestId = null // Test will be attached later or created via TestService
            };

            course.Videos.Add(video);
            course.Videos = course.Videos.OrderBy(v => v.Order).ToList();
            course.UpdatedAt = DateTime.UtcNow;

            await _context.Courses.ReplaceOneAsync(c => c.Id == courseId, course);
            return course;
        }

        public async Task<Course?> AddDocumentToCourseAsync(string courseId, string title, string fileUrl)
        {
            var course = await GetCourseByIdAsync(courseId);
            if (course == null) return null;

            var document = new Document
            {
                DocId = Guid.NewGuid().ToString(),
                Title = title,
                FileUrl = fileUrl,
                UploadedAt = DateTime.UtcNow
            };

            course.Documents.Add(document);
            course.UpdatedAt = DateTime.UtcNow;

            await _context.Courses.ReplaceOneAsync(c => c.Id == courseId, course);
            return course;
        }

        public async Task<bool> DeleteCourseAsync(string id)
        {
            var result = await _context.Courses.DeleteOneAsync(c => c.Id == id);
            
            // Also cleanup progress records, requests, and enrollments related to this course
            await _context.Enrollments.DeleteManyAsync(e => e.CourseId == id);
            await _context.Requests.DeleteManyAsync(r => r.CourseId == id);
            await _context.Progress.DeleteManyAsync(p => p.CourseId == id);

            return result.DeletedCount > 0;
        }
    }
}
