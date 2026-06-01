using Microsoft.Extensions.Configuration;
using MongoDB.Driver;
using mponline_lms_backend.Models;

namespace mponline_lms_backend.Services
{
    public class MongoDbContext
    {
        private readonly IMongoDatabase _database;

        public MongoDbContext(IConfiguration configuration)
        {
            var connectionString = configuration.GetValue<string>("MongoDbSettings:ConnectionString") ?? "mongodb://localhost:27017";
            var databaseName = configuration.GetValue<string>("MongoDbSettings:DatabaseName") ?? "MPOnlineLMS";
            
            var client = new MongoClient(connectionString);
            _database = client.GetDatabase(databaseName);
        }

        public IMongoCollection<User> Users => _database.GetCollection<User>("Users");
        public IMongoCollection<Course> Courses => _database.GetCollection<Course>("Courses");
        public IMongoCollection<Enrollment> Enrollments => _database.GetCollection<Enrollment>("Enrollments");
        public IMongoCollection<Request> Requests => _database.GetCollection<Request>("Requests");
        public IMongoCollection<Progress> Progress => _database.GetCollection<Progress>("Progress");
        public IMongoCollection<Test> Tests => _database.GetCollection<Test>("Tests");
    }
}
