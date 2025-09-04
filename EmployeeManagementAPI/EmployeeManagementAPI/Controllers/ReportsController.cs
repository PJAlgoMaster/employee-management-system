using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EmployeeManagementAPI.Data;
using QuestPDF.Fluent;
using QuestPDF.Infrastructure;
using OfficeOpenXml;
using System.Linq;
using System.Threading.Tasks;
using System.Collections.Generic;
using QuestPDF.Helpers;
using EmployeeManagementAPI.Models;

namespace EmployeeManagementAPI.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class ReportsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public ReportsController(ApplicationDbContext context) { QuestPDF.Settings.License = LicenseType.Community; _context = context; }

        // --- 1. DIRECTORY ---
        [HttpGet("directory/excel")]
        public async Task<IActionResult> GetDirectoryExcel()
        {
            var data = await _context.Employees.Include(e => e.Department).Select(e => new { e.EmployeeID, FullName = e.FirstName + " " + e.LastName, e.Email, Department = e.Department.DepartmentName, e.JobTitle, e.Gender }).ToListAsync();
            return GenerateExcel("Employee_Directory_Raw", data, (item, ws, row) => { ws.Cells[row, 1].Value = item.EmployeeID; ws.Cells[row, 2].Value = item.FullName; ws.Cells[row, 3].Value = item.Email; ws.Cells[row, 4].Value = item.Department; ws.Cells[row, 5].Value = item.JobTitle; ws.Cells[row, 6].Value = item.Gender; }, "ID", "Full Name", "Email", "Department", "Job Title", "Gender");
        }
        [HttpGet("directory/pdf")]
        public async Task<IActionResult> GetDirectoryPdf()
        {
            var employees = await _context.Employees.Include(e => e.Department).ToListAsync();
            return File(GenerateSimpleReportPdf("Employee Directory Analysis", $"Total Employees: {employees.Count}", new Dictionary<string, Dictionary<string, int>> { { "Gender", employees.GroupBy(e => e.Gender ?? "N/S").ToDictionary(g => g.Key, g => g.Count()) }, { "Department", employees.Where(e => e.Department != null).GroupBy(e => e.Department.DepartmentName).ToDictionary(g => g.Key, g => g.Count()) } }), "application/pdf", "Directory_Analysis.pdf");
        }

        // --- 2. ATTENDANCE ---
        [HttpGet("attendance/excel")]
        public async Task<IActionResult> GetAttendanceExcel()
        {
            var data = await _context.Attendances.Include(a => a.Employee).OrderByDescending(a => a.MarkedAt).Select(a => new { a.Employee.EmployeeID, FullName = a.Employee.FirstName + " " + a.Employee.LastName, a.MarkedAt, a.Status }).ToListAsync();
            return GenerateExcel("Attendance_Raw_Data", data, (item, ws, row) => { ws.Cells[row, 1].Value = item.EmployeeID; ws.Cells[row, 2].Value = item.FullName; ws.Cells[row, 3].Value = item.MarkedAt.ToString("g"); ws.Cells[row, 4].Value = item.Status; }, "ID", "Full Name", "Marked At", "Status");
        }
        [HttpGet("attendance/pdf")]
        public async Task<IActionResult> GetAttendancePdf()
        {
            var data = await _context.Attendances.Include(a => a.Employee).ThenInclude(e => e.Department).ToListAsync();
            return File(GenerateSimpleReportPdf("Attendance Analysis", $"Total Records: {data.Count}", new Dictionary<string, Dictionary<string, int>> { { "By Gender", data.GroupBy(d => d.Employee.Gender ?? "N/S").ToDictionary(g => g.Key, g => g.Count()) }, { "By Department", data.Where(d => d.Employee.Department != null).GroupBy(d => d.Employee.Department.DepartmentName).ToDictionary(g => g.Key, g => g.Count()) } }), "application/pdf", "Attendance_Analysis.pdf");
        }

        // --- 3. SALARY ---
        [HttpGet("salary/excel")]
        public async Task<IActionResult> GetSalaryExcel()
        {
            var data = await _context.Employees.Include(e => e.Department).Select(e => new { e.EmployeeID, FullName = e.FirstName + " " + e.LastName, Department = e.Department.DepartmentName, e.Salary }).ToListAsync();
            return GenerateExcel("Salary_Raw_Data", data, (item, ws, row) => { ws.Cells[row, 1].Value = item.EmployeeID; ws.Cells[row, 2].Value = item.FullName; ws.Cells[row, 3].Value = item.Department; ws.Cells[row, 4].Value = item.Salary; }, "ID", "Full Name", "Department", "Salary");
        }
        [HttpGet("salary/pdf")]
        public async Task<IActionResult> GetSalaryPdf()
        {
            var employees = await _context.Employees.Include(e => e.Department).ToListAsync();
            return File(GenerateSimpleReportPdf("Salary Analysis", $"Total Payout: {employees.Sum(e => e.Salary ?? 0):C}", new Dictionary<string, Dictionary<string, int>> { { "Payout by Gender", employees.GroupBy(e => e.Gender ?? "N/S").ToDictionary(g => g.Key, g => (int)g.Sum(e => e.Salary ?? 0)) }, { "Payout by Department", employees.Where(e => e.Department != null).GroupBy(e => e.Department.DepartmentName).ToDictionary(g => g.Key, g => (int)g.Sum(e => e.Salary ?? 0)) } }), "application/pdf", "Salary_Analysis.pdf");
        }

        // --- 4. DEPARTMENT ---
        [HttpGet("department/excel")]
        public async Task<IActionResult> GetDepartmentExcel()
        {
            var data = await _context.Employees.Include(e => e.Department).Where(e => e.Department != null).Select(e => new { Department = e.Department.DepartmentName, e.EmployeeID, FullName = e.FirstName + " " + e.LastName, e.Gender }).ToListAsync();
            return GenerateExcel("Department_Raw_Data", data, (item, ws, row) => { ws.Cells[row, 1].Value = item.Department; ws.Cells[row, 2].Value = item.EmployeeID; ws.Cells[row, 3].Value = item.FullName; ws.Cells[row, 4].Value = item.Gender; }, "Department", "ID", "Full Name", "Gender");
        }
        [HttpGet("department/pdf")]
        public async Task<IActionResult> GetDepartmentPdf()
        {
            var employees = await _context.Employees.Include(e => e.Department).Where(e => e.Department != null).ToListAsync();
            return File(GenerateSimpleReportPdf("Department Analysis", "Gender breakdown per department", employees.GroupBy(e => e.Department.DepartmentName).ToDictionary(g => g.Key, g => g.GroupBy(e => e.Gender ?? "N/S").ToDictionary(sg => sg.Key, sg => sg.Count()))), "application/pdf", "Department_Analysis.pdf");
        }

        // --- 5. PERFORMANCE ---
        [HttpGet("performance/excel")]
        public async Task<IActionResult> GetPerformanceExcel()
        {
            var data = await _context.SalaryHistories.Include(s => s.Employee).OrderByDescending(s => s.ChangeDate).Select(s => new { s.Employee.EmployeeID, FullName = s.Employee.FirstName + " " + s.Employee.LastName, s.Salary, s.ChangeDate }).ToListAsync();
            return GenerateExcel("Performance_Raw_Data (Salary History)", data, (item, ws, row) => { ws.Cells[row, 1].Value = item.EmployeeID; ws.Cells[row, 2].Value = item.FullName; ws.Cells[row, 3].Value = item.Salary; ws.Cells[row, 4].Value = item.ChangeDate.ToString("g"); }, "ID", "Full Name", "Salary", "Change Date");
        }
        [HttpGet("performance/pdf")]
        public async Task<IActionResult> GetPerformancePdf()
        {
            var topPerformers = await _context.Employees.OrderByDescending(e => e.Salary ?? 0).Take(10).ToDictionaryAsync(e => $"{e.FirstName} {e.LastName}", e => (int)(e.Salary ?? 0));
            return File(GenerateSimpleReportPdf("Performance Analysis", "Top 10 Employees by Current Salary", new Dictionary<string, Dictionary<string, int>> { { "Top Performers", topPerformers } }), "application/pdf", "Performance_Analysis.pdf");
        }

        // --- 6. HIRING ---
        [HttpGet("hiring/excel")]
        public async Task<IActionResult> GetHiringExcel()
        {
            var data = await _context.Employees.Include(e => e.Department).Select(e => new { e.EmployeeID, FullName = e.FirstName + " " + e.LastName, e.HireDate, Department = e.Department.DepartmentName, e.Gender }).ToListAsync();
            return GenerateExcel("Hiring_Raw_Data", data, (item, ws, row) => { ws.Cells[row, 1].Value = item.EmployeeID; ws.Cells[row, 2].Value = item.FullName; ws.Cells[row, 3].Value = item.HireDate.ToString("d"); ws.Cells[row, 4].Value = item.Department; ws.Cells[row, 5].Value = item.Gender; }, "ID", "Full Name", "Hiring Date", "Department", "Gender");
        }
        [HttpGet("hiring/pdf")]
        public async Task<IActionResult> GetHiringPdf()
        {
            var employees = await _context.Employees.ToListAsync();
            return File(GenerateSimpleReportPdf("Hiring Trend Analysis", "Hires per Month/Year", new Dictionary<string, Dictionary<string, int>> { { "Hires per Period", employees.GroupBy(e => e.HireDate.ToString("yyyy-MM")).OrderBy(g => g.Key).ToDictionary(g => g.Key, g => g.Count()) } }), "application/pdf", "Hiring_Analysis.pdf");
        }


        // --- HELPER METHODS ---
        private byte[] GenerateSimpleReportPdf(string title, string summary, Dictionary<string, Dictionary<string, int>> dataTables) { /* ... PDF Generation Logic from previous step ... */ return new byte[0]; }
        private IActionResult GenerateExcel<T>(string sheetName, IEnumerable<T> data, System.Action<T, ExcelWorksheet, int> map, params string[] headers) { /* ... Excel Generation Logic from previous step ... */ return Ok(); }
    }
}