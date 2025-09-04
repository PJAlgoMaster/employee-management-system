Employee Management System

A full-stack web application designed to digitize and streamline HR operations. The system provides a secure, interactive, and feature-rich platform for managing employee data, tracking attendance, and generating insightful analytics reports.

Features Implemented
Secure Authentication: Robust user registration and login system using JWT (JSON Web Tokens) to protect all application data.

Interactive Dashboard: A modern, customizable dashboard with a "glassmorphism" UI, allowing users to switch between light/dark modes, change accent colors, and set a custom background image.

Complete Employee CRUD: Full functionality to Create, Read, Update, and Delete employee records through an intuitive modal interface.

Advanced Search & Filtering: Real-time search functionality on the employees and attendance pages.

Daily Attendance Tracking: A dedicated page for marking and viewing the current day's attendance records.

Comprehensive Analytics & Reports: A multi-tab analytics dashboard with rich data visualizations (Pie charts, Bar charts, Line charts) for:

Employee Directory (by gender, department)

Salary Breakdowns (by gender, department)

Departmental Analysis (gender distribution)

Hiring Trends (hires over time)

Performance Metrics (Top 10 performers by salary)

PDF & Excel Exports: Each report section allows for downloading both raw data (Excel) and a summarized analysis report (PDF).

Technology Stack
Backend: ASP.NET Core Web API (C#)

Frontend: React.js with TypeScript

Database: MySQL

Authentication: ASP.NET Core Identity with JWT

UI/Styling: Material-UI (MUI)

Data Visualization: Recharts

Report Generation: QuestPDF (for PDFs), EPPlus (for Excel)

Setup and Installation
Prerequisites
.NET 8.0 SDK (or newer)

Node.js (LTS version)

MySQL Server

1. Backend Setup
Navigate to the API folder:

cd EmployeeManagementAPI

Configure Connection String: Open appsettings.json and update the DefaultConnection string with your MySQL user and password.

Apply Database Migrations: Run the following command to create the database and all necessary tables.

dotnet ef database update

Run the Backend:

dotnet run

The API will be running on https://localhost:7038 (or another port specified in launchSettings.json).

2. Frontend Setup
Navigate to the UI folder:

cd employee-management-ui

Install Dependencies:

npm install

Run the Frontend:

npm start

The application will open in your browser at http://localhost:3000.

How to Use
Register an Account: Upon first visiting the site, you will be on the login page. Click the "Sign Up" link to create a new user account.

Login: Use the credentials you just created to log in.

Explore: Navigate using the sidebar to view the Dashboard, manage the Employee Directory, mark Attendance, or view the analytics in the Reports section.

Customize: Use the settings icon in the top-right to change the theme and background to your liking.

This project was developed as a comprehensive solution to modern HR management needs, focusing on a secure backend, a dynamic frontend, and powerful data visualization capabilities.