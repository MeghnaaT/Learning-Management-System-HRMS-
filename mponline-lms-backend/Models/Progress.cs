using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;
using System.Collections.Generic;

namespace mponline_lms_backend.Models
{
    public class Progress
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        [BsonRepresentation(BsonType.ObjectId)]
        public string EnrollmentId { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string EmployeeId { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string CourseId { get; set; } = string.Empty;

        public int TotalVideos { get; set; }

        public int CompletedVideos { get; set; }

        public int RemainingVideos { get; set; }

        public double CompletionPercentage { get; set; }

        public List<VideoProgressItem> VideoProgress { get; set; } = new List<VideoProgressItem>();

        public bool CourseCompleted { get; set; }

        public DateTime? CompletedAt { get; set; }
    }

    public class VideoProgressItem
    {
        public string VideoId { get; set; } = string.Empty;

        public bool IsWatched { get; set; }

        public bool TestPassed { get; set; }

        public DateTime? CompletedAt { get; set; }
    }
}
