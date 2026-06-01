using System;
using System.IO;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.IdentityModel.Tokens;
using MongoDB.Driver;
using mponline_lms_backend.Models;
using mponline_lms_backend.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// Configure Kestrel & Form Limits for large video uploads (up to 500 MB)
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 524288000; // 500 MB
});

builder.Services.Configure<Microsoft.AspNetCore.Http.Features.FormOptions>(options =>
{
    options.ValueLengthLimit = int.MaxValue;
    options.MultipartBodyLengthLimit = 524288000; // 500 MB
    options.MultipartHeadersLengthLimit = int.MaxValue;
});

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173") // Vite React default URL
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// Configure MongoDB & business services
builder.Services.AddSingleton<MongoDbContext>();
builder.Services.AddSingleton<AuthService>();
builder.Services.AddSingleton<UserService>();
builder.Services.AddSingleton<CourseService>();
builder.Services.AddSingleton<EnrollmentService>();
builder.Services.AddSingleton<RequestService>();
builder.Services.AddSingleton<ProgressService>();
builder.Services.AddSingleton<TestService>();
builder.Services.AddSingleton<FileStorageService>();

// Configure JWT Authentication
var jwtSecret = builder.Configuration.GetValue<string>("JwtSettings:Secret") ?? "MPOnline_LMS_Super_Secret_JWT_Key_2026_Secure!";
var jwtIssuer = builder.Configuration.GetValue<string>("JwtSettings:Issuer") ?? "MPOnlineLMSBackend";
var jwtAudience = builder.Configuration.GetValue<string>("JwtSettings:Audience") ?? "MPOnlineLMSFrontend";

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtIssuer,
        ValidAudience = jwtAudience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
        ClockSkew = TimeSpan.Zero
    };
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Ensure uploads folder exists in wwwroot/uploads
var uploadsPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
if (!Directory.Exists(uploadsPath))
{
    Directory.CreateDirectory(uploadsPath);
}

// Serve static files from wwwroot
app.UseStaticFiles();

// Also register specific FileProvider for /uploads request routing
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(uploadsPath),
    RequestPath = "/uploads"
});

// Seed default Administrator account if no admins exist
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<MongoDbContext>();
    var authService = scope.ServiceProvider.GetRequiredService<AuthService>();
    
    var adminUser = await context.Users.Find(u => u.Role == "Admin").FirstOrDefaultAsync();
    if (adminUser == null)
    {
        var seededAdmin = new User
        {
            Name = "MPOnline Admin",
            Email = "admin@mponline.gov.in",
            PasswordHash = authService.HashPassword("Admin@12345"),
            Role = "Admin",
            CreatedBy = "System",
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        };
        await context.Users.InsertOneAsync(seededAdmin);
        Console.WriteLine("Seeded administrator account: admin@mponline.gov.in");
    }
}

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowReactApp");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
