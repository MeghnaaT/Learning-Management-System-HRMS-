using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System.Collections.Generic;

namespace mponline_lms_backend.Models
{
    public class Test
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        public string VideoId { get; set; } = string.Empty;

        public List<Question> Questions { get; set; } = new List<Question>();

        public int PassingScore { get; set; } // e.g. 3 out of 5 correct
    }

    public class Question
    {
        public string QuestionId { get; set; } = System.Guid.NewGuid().ToString();

        public string Text { get; set; } = string.Empty;

        public List<string> Options { get; set; } = new List<string>();

        public string CorrectAnswer { get; set; } = string.Empty; // text of the correct option
    }
}
