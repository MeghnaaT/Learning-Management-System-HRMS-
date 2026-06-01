using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;

namespace mponline_lms_backend.Models
{
    public class Request
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        [BsonRepresentation(BsonType.ObjectId)]
        public string CourseId { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string EmployeeId { get; set; } = string.Empty;

        public string Status { get; set; } = "pending"; // "pending", "approved", "rejected"

        public DateTime RequestedAt { get; set; } = DateTime.UtcNow;

        [BsonRepresentation(BsonType.ObjectId)]
        public string? ReviewedBy { get; set; } // Admin/Manager ID

        public DateTime? ReviewedAt { get; set; }

        public string? RejectionReason { get; set; }
    }
}
