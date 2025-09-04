using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EmployeeManagementAPI.Data;
using System.Linq;
using System.Threading.Tasks;

namespace EmployeeManagementAPI.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class AnalyticsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AnalyticsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetAnalyticsSummary()
        {
            var employees = await _context.Employees.Include(e => e.Department).ToListAsync();
            var attendances = await _context.Attendances.Include(a => a.Employee).ThenInclude(e => e.Department).ToListAsync();

            return Ok(new
            {
                // Directory & General Stats
                totalEmployees = employees.Count,
                genderDistribution = employees.GroupBy(e => e.Gender ?? "N/S").Select(g => new { Name = g.Key, Value = g.Count() }),
                departmentDistribution = employees.Where(e => e.Department != null).GroupBy(e => e.Department.DepartmentName).Select(g => new { Name = g.Key, Value = g.Count() }),

                // Attendance Stats
                attendanceByGender = attendances.GroupBy(x => x.Employee.Gender ?? "N/S").Select(g => new { Name = g.Key, Value = g.Count() }),
                attendanceByDepartment = attendances.Where(x => x.Employee.Department != null).GroupBy(x => x.Employee.Department.DepartmentName).Select(g => new { Name = g.Key, Value = g.Count() }),

                // Salary Stats
                genderSalary = employees.GroupBy(e => e.Gender ?? "N/S").Select(g => new { Name = g.Key, Value = g.Sum(e => e.Salary ?? 0) }),
                departmentSalary = employees.Where(e => e.Department != null).GroupBy(e => e.Department.DepartmentName).Select(g => new { Name = g.Key, Value = g.Sum(e => e.Salary ?? 0) }),

                // Department Report Stats
                departmentGenderBreakdown = employees.Where(e => e.Department != null).GroupBy(e => e.Department.DepartmentName)
                    .Select(g => new {
                        Department = g.Key,
                        Male = g.Count(e => e.Gender == "Male"),
                        Female = g.Count(e => e.Gender == "Female"),
                        Other = g.Count(e => e.Gender != "Male" && e.Gender != "Female")
                    }),

                // Performance Metrics Stats
                topPerformers = employees.OrderByDescending(e => e.Salary ?? 0).Take(10)
                    .Select(e => new { FullName = $"{e.FirstName} {e.LastName}", e.Salary }),

                // Hiring Trends Stats
                hiringTrends = employees.GroupBy(e => e.HireDate.ToString("yyyy-MM"))
                                        .OrderBy(g => g.Key)
                                        .Select(g => new { Name = g.Key, Hires = g.Count() })
            });
        }
    }
}