INSERT INTO Departments (department_id, name, capacity) VALUES
    (1, 'Outreach', 20),
    (2, 'Accounts', 15),
    (3, 'CSE', 50);

INSERT INTO Employees
    (employee_id, first_name, last_name, email, title, photograph_path, department)
VALUES
    (1, 'Outreach', 'Admin', 'shivakrishnaanand@gmail.com', 'Outreach Coordinator', NULL, 1),
    (2, 'Accounts', 'User', 'user.accounts@gmail.com', 'Accounts Officer', NULL, 2),
    (3, 'bread', '', 'breadcrums78@gmail.com', 'ERP User', NULL, 2);

INSERT INTO Organisations (id, name, address) VALUES
    (1, 'Google India', 'No. 3, RMZ Infinity, Old Madras Road, Bengaluru, Karnataka 560016'),
    (2, 'Microsoft IDC', 'Gachibowli, Hyderabad, Telangana 500032'),
    (3, 'Texas Instruments India', 'Bagmane Tech Park, CV Raman Nagar, Bengaluru, Karnataka 560093'),
    (4, 'Atlassian India', 'Embassy Tech Village, Devarabeesanahalli, Bengaluru, Karnataka 560103');

INSERT INTO Organisation_HR
    (id, first_name, last_name, email, contact_number, organisation_id)
VALUES
    (1, 'Ananya', 'Rao', 'ananya.rao@example.com', '+919876543210', 1),
    (2, 'Rohit', 'Mehta', 'rohit.mehta@example.com', '+919876543211', 1),
    (3, 'Priya', 'Reddy', 'priya.reddy@example.com', '+919876543212', 2),
    (4, 'Arjun', 'Nair', 'arjun.nair@example.com', '+919876543213', 3),
    (5, 'Kavya', 'Iyer', 'kavya.iyer@example.com', '+919876543214', 3),
    (6, 'Neha', 'Sharma', 'neha.sharma@example.com', '+919876543215', 4);
