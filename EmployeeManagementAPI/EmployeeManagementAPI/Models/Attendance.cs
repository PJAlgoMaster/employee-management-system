using System;
using System.ComponentModel.DataAnnotations;

namespace EmployeeManagementAPI.Models
{
    public class Attendance
    {
        [Key]
        public int AttendanceID { get; set; }

        [Required]
        public int EmployeeID { get; set; }
        public Employee Employee { get; set; }

        [Required]
        public DateTime Date { get; set; } // The date of the record

        public DateTime MarkedAt { get; set; } // The precise timestamp

        [Required]
        public string Status { get; set; } // e.g., "Present", "On Leave"
    }
}