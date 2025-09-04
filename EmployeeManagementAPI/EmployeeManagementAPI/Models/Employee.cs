using System;
using System.Collections.Generic; // for ICollection
using System.ComponentModel.DataAnnotations;

namespace EmployeeManagementAPI.Models
{
    public class Employee
    {
        public int EmployeeID { get; set; }

        [Required, StringLength(50)]
        public string FirstName { get; set; }

        [Required, StringLength(50)]
        public string LastName { get; set; }

        [Required, EmailAddress]
        public string Email { get; set; }

        public string? PhoneNumber { get; set; }

        public DateTime HireDate { get; set; }

        public string? JobTitle { get; set; }

        public decimal? Salary { get; set; }

        public string? Gender { get; set; }

        public int? DepartmentID { get; set; }

        public Department? Department { get; set; }

        // Navigation property for salary history tracking
        public ICollection<SalaryHistory> SalaryHistories { get; set; }
    }
}
