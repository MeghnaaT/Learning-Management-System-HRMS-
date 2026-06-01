using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using MongoDB.Driver;
using mponline_lms_backend.DTOs;
using mponline_lms_backend.Models;

namespace mponline_lms_backend.Services
{
    public class TestService
    {
        private readonly MongoDbContext _context;
        private readonly ProgressService _progressService;

        public TestService(MongoDbContext context, ProgressService progressService)
        {
            _context = context;
            _progressService = progressService;
        }

        public async Task<Test?> GetTestByVideoIdAsync(string videoId)
        {
            return await _context.Tests.Find(t => t.VideoId == videoId).FirstOrDefaultAsync();
        }

        public async Task<Test?> GetTestByIdAsync(string testId)
        {
            return await _context.Tests.Find(t => t.Id == testId).FirstOrDefaultAsync();
        }

        public async Task<Test> CreateOrUpdateTestAsync(string videoId, Test testInput)
        {
            var existingTest = await GetTestByVideoIdAsync(videoId);
            
            if (existingTest != null)
            {
                existingTest.Questions = testInput.Questions;
                existingTest.PassingScore = testInput.PassingScore;
                await _context.Tests.ReplaceOneAsync(t => t.Id == existingTest.Id, existingTest);
                return existingTest;
            }
            else
            {
                testInput.VideoId = videoId;
                await _context.Tests.InsertOneAsync(testInput);

                // Update Course Video to link this TestId
                var course = await _context.Courses.Find(c => c.Videos.Any(v => v.VideoId == videoId)).FirstOrDefaultAsync();
                if (course != null)
                {
                    var video = course.Videos.First(v => v.VideoId == videoId);
                    video.TestId = testInput.Id;
                    await _context.Courses.ReplaceOneAsync(c => c.Id == course.Id, course);
                }

                return testInput;
            }
        }

        public async Task<SubmitTestResponse> SubmitAnswersAsync(string employeeId, string testId, SubmitTestRequest request)
        {
            var test = await GetTestByIdAsync(testId);
            if (test == null)
            {
                throw new Exception("Test not found");
            }

            int score = 0;
            foreach (var question in test.Questions)
            {
                var submittedAnswer = request.Answers.FirstOrDefault(a => a.QuestionId == question.QuestionId);
                if (submittedAnswer != null && 
                    submittedAnswer.SelectedAnswer.Trim().ToLower() == question.CorrectAnswer.Trim().ToLower())
                {
                    score++;
                }
            }

            bool passed = score >= test.PassingScore;

            if (passed)
            {
                // Find course and videoId to mark progress
                var course = await _context.Courses.Find(c => c.Videos.Any(v => v.VideoId == test.VideoId)).FirstOrDefaultAsync();
                if (course != null)
                {
                    await _progressService.MarkTestPassedAsync(employeeId, course.Id!, test.VideoId);
                }
            }

            return new SubmitTestResponse
            {
                Passed = passed,
                Score = score,
                TotalQuestions = test.Questions.Count,
                PassingScore = test.PassingScore
            };
        }
    }
}
