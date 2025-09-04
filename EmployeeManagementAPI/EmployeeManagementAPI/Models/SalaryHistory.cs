using System;
using System.ComponentModel.DataAnnotations;

namespace EmployeeManagementAPI.Models
{
    public class SalaryHistory
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int EmployeeID { get; set; }

        public Employee Employee { get; set; }

        [Required]
        public decimal Salary { get; set; }

        [Required]
        public DateTime ChangeDate { get; set; }
    }
}
