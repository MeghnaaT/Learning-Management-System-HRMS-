using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;
using System.Collections.Generic;

namespace mponline_lms_backend.Models
{
    public class Course
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public string Category { get; set; } = string.Empty;

        public string ThumbnailUrl { get; set; } = string.Empty;

        public string CreatedByAdminId { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public bool IsActive { get; set; } = true;

        public List<Video> Videos { get; set; } = new List<Video>();

        public List<Document> Documents { get; set; } = new List<Document>();
    }

    public class Video
    {
        [BsonElement("VideoId")]
        public string VideoId { get; set; } = Guid.NewGuid().ToString();

        public string Title { get; set; } = string.Empty;

        public string VideoUrl { get; set; } = string.Empty;

        public int Order { get; set; }

        public string? TestId { get; set; } // Associated quiz
    }

    public class Document
    {
        [BsonElement("DocId")]
        public string DocId { get; set; } = Guid.NewGuid().ToString();

        public string Title { get; set; } = string.Empty;

        public string FileUrl { get; set; } = string.Empty;

        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    }
}
