using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;

namespace mponline_lms_backend.Models
{
    public class Enrollment
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        [BsonRepresentation(BsonType.ObjectId)]
        public string CourseId { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string EmployeeId { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string AssignedBy { get; set; } = string.Empty; // Manager or Admin who assigned it

        public DateTime AssignedAt { get; set; } = DateTime.UtcNow;

        public string Status { get; set; } = "assigned";
    }
}
