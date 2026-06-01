using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;

namespace mponline_lms_backend.Models
{
    public class User
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string PasswordHash { get; set; } = string.Empty;

        public string Role { get; set; } = string.Empty; // "Admin", "Manager", "Employee"

        public string CreatedBy { get; set; } = string.Empty; // Admin who created the account

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public bool IsActive { get; set; } = true;
    }
}
