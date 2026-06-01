using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using MongoDB.Driver;
using mponline_lms_backend.DTOs;
using mponline_lms_backend.Models;

namespace mponline_lms_backend.Services
{
    public class UserService
    {
        private readonly MongoDbContext _context;
        private readonly AuthService _authService;

        public UserService(MongoDbContext context, AuthService authService)
        {
            _context = context;
            _authService = authService;
        }

        public async Task<List<User>> GetAllUsersAsync()
        {
            return await _context.Users.Find(_ => true).ToListAsync();
        }

        public async Task<User?> GetUserByIdAsync(string id)
        {
            return await _context.Users.Find(u => u.Id == id).FirstOrDefaultAsync();
        }

        public async Task<User?> GetUserByEmailAsync(string email)
        {
            return await _context.Users.Find(u => u.Email.ToLower() == email.ToLower()).FirstOrDefaultAsync();
        }

        public async Task<User?> CreateUserAsync(CreateUserRequest request, string createdByAdminId)
        {
            // Check duplicate email
            var existingUser = await GetUserByEmailAsync(request.Email);
            if (existingUser != null)
            {
                throw new Exception("Email is already registered");
            }

            var user = new User
            {
                Name = request.Name,
                Email = request.Email.ToLower(),
                PasswordHash = _authService.HashPassword(request.Password),
                Role = request.Role,
                CreatedBy = createdByAdminId,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            await _context.Users.InsertOneAsync(user);
            return user;
        }

        public async Task<User?> UpdateUserAsync(string id, UpdateUserRequest request)
        {
            var user = await GetUserByIdAsync(id);
            if (user == null) return null;

            // Check if email has changed and if the new email is already taken
            if (user.Email.ToLower() != request.Email.ToLower())
            {
                var existingUser = await GetUserByEmailAsync(request.Email);
                if (existingUser != null)
                {
                    throw new Exception("New email is already registered");
                }
            }

            user.Name = request.Name;
            user.Email = request.Email.ToLower();
            user.IsActive = request.IsActive;

            if (!string.IsNullOrEmpty(request.Password))
            {
                user.PasswordHash = _authService.HashPassword(request.Password);
            }

            await _context.Users.ReplaceOneAsync(u => u.Id == id, user);
            return user;
        }

        public async Task<bool> DeleteUserAsync(string id)
        {
            var result = await _context.Users.DeleteOneAsync(u => u.Id == id);
            return result.DeletedCount > 0;
        }
    }
}
