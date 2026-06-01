using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using MongoDB.Driver;
using mponline_lms_backend.Models;

namespace mponline_lms_backend.Services
{
    public class ProgressService
    {
        private readonly MongoDbContext _context;

        public ProgressService(MongoDbContext context)
        {
            _context = context;
        }

        public async Task<List<Progress>> GetAllProgressAsync()
        {
            return await _context.Progress.Find(_ => true).ToListAsync();
        }

        public async Task<List<Progress>> GetProgressByEmployeeIdAsync(string employeeId)
        {
            return await _context.Progress.Find(p => p.EmployeeId == employeeId).ToListAsync();
        }

        public async Task<Progress?> GetProgressByCourseAndEmployeeAsync(string courseId, string employeeId)
        {
            return await _context.Progress
                .Find(p => p.CourseId == courseId && p.EmployeeId == employeeId)
                .FirstOrDefaultAsync();
        }

        public async Task<Progress?> MarkVideoWatchedAsync(string employeeId, string courseId, string videoId)
        {
            var progress = await GetProgressByCourseAndEmployeeAsync(courseId, employeeId);
            if (progress == null) return null;

            var course = await _context.Courses.Find(c => c.Id == courseId).FirstOrDefaultAsync();
            if (course == null) return null;

            // Enforce ordering: Ensure all previous videos are completed (watched and test passed)
            var videoIndex = course.Videos.FindIndex(v => v.VideoId == videoId);
            if (videoIndex > 0)
            {
                for (int i = 0; i < videoIndex; i++)
                {
                    var prevVideoId = course.Videos[i].VideoId;
                    var prevProgress = progress.VideoProgress.FirstOrDefault(vp => vp.VideoId == prevVideoId);
                    if (prevProgress == null || !prevProgress.IsWatched || !prevProgress.TestPassed)
                    {
                        throw new Exception("You must complete all previous videos and tests first.");
                    }
                }
            }

            var videoProgress = progress.VideoProgress.FirstOrDefault(vp => vp.VideoId == videoId);
            if (videoProgress == null)
            {
                videoProgress = new VideoProgressItem { VideoId = videoId };
                progress.VideoProgress.Add(videoProgress);
            }

            videoProgress.IsWatched = true;

            // If this video does not have a test, we can mark it as TestPassed = true automatically.
            var video = course.Videos.FirstOrDefault(v => v.VideoId == videoId);
            if (video == null) return null;

            // Check if test exists for this video. If no test is set or exists, let's mark test as passed.
            var hasTest = !string.IsNullOrEmpty(video.TestId) && 
                          await _context.Tests.Find(t => t.Id == video.TestId).AnyAsync();

            if (!hasTest)
            {
                videoProgress.TestPassed = true;
                videoProgress.CompletedAt = DateTime.UtcNow;
                RecalculateProgress(progress);
            }
            else
            {
                // Test is required, so we do not mark TestPassed = true yet.
                // We recalculate in case anything else changed.
                RecalculateProgress(progress);
            }

            await _context.Progress.ReplaceOneAsync(p => p.Id == progress.Id, progress);
            return progress;
        }

        public async Task<Progress?> MarkTestPassedAsync(string employeeId, string courseId, string videoId)
        {
            var progress = await GetProgressByCourseAndEmployeeAsync(courseId, employeeId);
            if (progress == null) return null;

            var videoProgress = progress.VideoProgress.FirstOrDefault(vp => vp.VideoId == videoId);
            if (videoProgress == null)
            {
                videoProgress = new VideoProgressItem { VideoId = videoId };
                progress.VideoProgress.Add(videoProgress);
            }

            videoProgress.IsWatched = true;
            videoProgress.TestPassed = true;
            videoProgress.CompletedAt = DateTime.UtcNow;

            RecalculateProgress(progress);

            await _context.Progress.ReplaceOneAsync(p => p.Id == progress.Id, progress);
            return progress;
        }

        private void RecalculateProgress(Progress progress)
        {
            // A video is fully completed only when watched AND test passed
            progress.CompletedVideos = progress.VideoProgress.Count(vp => vp.IsWatched && vp.TestPassed);
            
            // Adjust TotalVideos in case course was modified
            if (progress.TotalVideos <= 0) progress.TotalVideos = 1; // prevent divide by zero
            
            progress.RemainingVideos = Math.Max(0, progress.TotalVideos - progress.CompletedVideos);
            progress.CompletionPercentage = Math.Round(((double)progress.CompletedVideos / progress.TotalVideos) * 100, 2);

            if (progress.CompletedVideos >= progress.TotalVideos)
            {
                progress.CourseCompleted = true;
                progress.CompletedAt = DateTime.UtcNow;
            }
            else
            {
                progress.CourseCompleted = false;
                progress.CompletedAt = null;
            }
        }
    }
}
