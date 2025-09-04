using System;
using System.Linq;
using System.Threading.Tasks;
using System.Collections.Generic;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EmployeeManagementAPI.Data;
using EmployeeManagementAPI.Models;

namespace EmployeeManagementAPI.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class AttendanceController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AttendanceController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Helper: Converts UTC to IST (Asia/Kolkata)
        public static DateTime ConvertToIST(DateTime utcDateTime)
        {
            TimeZoneInfo indianZone = TimeZoneInfo.FindSystemTimeZoneById("India Standard Time");
            return TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(utcDateTime, DateTimeKind.Utc), indianZone);
        }

        public class AttendanceRecordDto
        {
            public int EmployeeID { get; set; }
            public string FirstName { get; set; }
            public string LastName { get; set; }
            public string Email { get; set; }
            public DateTime MarkedAt { get; set; } // Shown in IST
        }

        [HttpGet("today")]
        public async Task<ActionResult<IEnumerable<AttendanceRecordDto>>> GetTodaysAttendance()
        {
            var indianZone = TimeZoneInfo.FindSystemTimeZoneById("India Standard Time");

            // Current IST datetime
            var nowIST = ConvertToIST(DateTime.UtcNow);

            // Start and end of today in IST
            var istStart = nowIST.Date;
            var istEnd = istStart.AddDays(1);

            // Convert to UTC
            var utcStart = TimeZoneInfo.ConvertTimeToUtc(istStart, indianZone);
            var utcEnd = TimeZoneInfo.ConvertTimeToUtc(istEnd, indianZone);

            var todaysRecords = await _context.Attendances
                .Where(a => a.MarkedAt >= utcStart && a.MarkedAt < utcEnd)
                .Select(a => new AttendanceRecordDto
                {
                    EmployeeID = a.Employee.EmployeeID,
                    FirstName = a.Employee.FirstName,
                    LastName = a.Employee.LastName,
                    Email = a.Employee.Email,
                    MarkedAt = ConvertToIST(a.MarkedAt) // Show IST time
                })
                .ToListAsync();

            return Ok(todaysRecords);
        }

        public class MarkAttendanceModel
        {
            public int EmployeeId { get; set; }
        }

        [HttpPost("mark")]
        public async Task<IActionResult> MarkAttendance([FromBody] MarkAttendanceModel model)
        {
            var employee = await _context.Employees.FindAsync(model.EmployeeId);
            if (employee == null)
            {
                return NotFound(new { message = "Employee not found." });
            }

            var indianZone = TimeZoneInfo.FindSystemTimeZoneById("India Standard Time");

            // Get current IST datetime and today's IST start/end
            var nowIST = ConvertToIST(DateTime.UtcNow);
            var istStart = nowIST.Date;
            var istEnd = istStart.AddDays(1);

            // Convert IST window to UTC
            var utcStart = TimeZoneInfo.ConvertTimeToUtc(istStart, indianZone);
            var utcEnd = TimeZoneInfo.ConvertTimeToUtc(istEnd, indianZone);

            // Check if attendance already marked for today IST (converted to UTC)
            var alreadyMarked = await _context.Attendances
                .AnyAsync(a => a.EmployeeID == model.EmployeeId && a.MarkedAt >= utcStart && a.MarkedAt < utcEnd);

            if (alreadyMarked)
            {
                return Conflict(new { message = $"{employee.FirstName} {employee.LastName}'s attendance is already marked for today." });
            }

            var nowUTC = DateTime.UtcNow;

            var newAttendanceRecord = new Attendance
            {
                EmployeeID = model.EmployeeId,
                Date = utcStart.Date, // Save attendance for today IST as UTC start of day
                MarkedAt = nowUTC,
                Status = "Present"
            };

            _context.Attendances.Add(newAttendanceRecord);
            await _context.SaveChangesAsync();

            var result = new AttendanceRecordDto
            {
                EmployeeID = employee.EmployeeID,
                FirstName = employee.FirstName,
                LastName = employee.LastName,
                Email = employee.Email,
                MarkedAt = nowIST // Return as IST for UI
            };

            return Ok(result);
        }
    }
}
