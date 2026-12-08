# Academic ERP — Outreach Organisation Portal

A local web app for browsing organisations and their HR contacts. The React/Vite frontend uses Google sign-in; the Spring Boot API verifies the Google identity against the `Employees` table. Employees in the Outreach department can manage organisations, while other registered employees can view and search them.

## Requirements

- Git
- Java 17 or newer
- Maven 3.9+
- Node.js LTS and npm
- MySQL 8+
- OpenSSL (to generate a local JWT secret)
- A Google OAuth 2.0 Web application client ID

IntelliJ IDEA is optional. A JDK (not just a JRE) and Maven are also needed to run the backend from a terminal; IntelliJ can manage them if you prefer not to install Maven separately. The MySQL server and command-line client are both needed. The commands below use Bash on Linux/macOS (or Git Bash/WSL on Windows).

Check your installed tools:

```bash
git --version
java -version
mvn -version
node --version
npm --version
mysql --version
openssl version
```

## First-time setup

### 1. Clone the project

```bash
git clone https://github.com/Shiva-sai-krishna/Academia.git
cd Academia
```

### 2. Create and seed the MySQL database

Start MySQL, then connect using a MySQL administrator account:

```bash
sudo mysql
```

At the MySQL prompt, create a local application user. Replace the sample password with one you choose; it is not a project-provided credential.

```sql
CREATE DATABASE academic_erp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'erp_user'@'localhost' IDENTIFIED BY 'erp_password';
GRANT ALL PRIVILEGES ON academic_erp.* TO 'erp_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

From the repository root, apply each SQL script once and in this order:

```bash
mysql --user=erp_user --password academic_erp < sql/create_organisation_tables.sql
mysql --user=erp_user --password academic_erp < sql/alter_organisation_tables.sql
mysql --user=erp_user --password academic_erp < sql/insert_organisation_data.sql
```

Each command prompts for the application user's password. The schema scripts create the tables and constraints; the last script adds sample departments, employees, organisations, and HR contacts. Do not rerun these scripts on an already seeded database.

### 3. Configure Google sign-in

In Google Cloud Console, create an OAuth 2.0 **Web application** client and add this Authorized JavaScript origin:

```text
http://localhost:5173
```

Use the resulting client ID for both the backend and frontend configuration below. The project does not provide a Google client ID; create one in your own Google Cloud project. The client ID is public configuration, not a client secret. Do not put a Google OAuth client secret in this frontend app.

### 4. Set environment variables

Required backend variables are `DB_USERNAME`, `DB_PASSWORD`, `GOOGLE_CLIENT_ID`, and `JWT_SECRET`. `DB_URL` is optional and defaults to `jdbc:mysql://localhost:3306/academic_erp`; `JWT_EXPIRATION_MS` is optional and defaults to `86400000` (24 hours).

In the terminal that will run the backend, from the repository root, set:

```bash
export DB_URL='jdbc:mysql://localhost:3306/academic_erp'
export DB_USERNAME='erp_user'
read -rsp 'MySQL application password: ' DB_PASSWORD
echo
export DB_PASSWORD
export GOOGLE_CLIENT_ID='your-client-id.apps.googleusercontent.com'
export JWT_SECRET="$(openssl rand -base64 48)"
```

Enter the same MySQL password chosen in step 2 when prompted. The generated JWT secret is specific to this running environment; generate a new one for each new local setup and keep it private. To use a fixed local secret across terminal sessions, store it in a password manager or a local, ignored environment file rather than committing it.

Configure Vite separately. In another terminal, copy the example and replace the placeholder with the same Google client ID:

```bash
cp frontend/.env.example frontend/.env
```

`frontend/.env` should contain:

```dotenv
VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

Vite reads this file when it starts; restart the frontend after changing it. `VITE_` variables are embedded in browser code, so never put passwords, JWT secrets, or OAuth client secrets there.

### 5. Start the application

In the backend terminal, from the repository root (with the environment variables from step 4 exported):

```bash
cd backend
mvn spring-boot:run
```

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. The API runs on <http://localhost:8080>; the Vite development server proxies API requests to it. `npm install` is needed once after cloning, or again after frontend dependencies change.

## Environment variable reference

| Variable | Required? | Value |
|---|---|---|
| `DB_URL` | No | `jdbc:mysql://localhost:3306/academic_erp` by default |
| `DB_USERNAME` | Yes | `erp_user` if created as above |
| `DB_PASSWORD` | Yes | The password you chose for the local MySQL user; there is no shared/default password |
| `GOOGLE_CLIENT_ID` | Yes | Your Google OAuth Web client ID |
| `JWT_SECRET` | Yes | Generate with `openssl rand -base64 48`; at least 32 bytes |
| `JWT_EXPIRATION_MS` | No | `86400000` by default |
| `VITE_GOOGLE_CLIENT_ID` | Yes, for frontend | The same Google OAuth Web client ID, in `frontend/.env` |

On macOS/Linux, `export NAME='value'` sets a variable for the current terminal and programs launched from it. The MySQL password command above prompts without echoing the value. In Windows PowerShell, set backend values with `$env:NAME = 'value'` (for example, `$env:DB_USERNAME = 'erp_user'`); use Git Bash or WSL for the `openssl` command, and create `frontend\.env` with the `VITE_GOOGLE_CLIENT_ID=...` line for the frontend.

## Managing employees

Employee provisioning is currently done directly in MySQL; this project has no employee-management screen or employee CRUD API. Sign-in is allowed only when the verified Google account email already exists in `Employees`. The seed data includes an Outreach employee (`shivakrishnaanand@gmail.com`) and Accounts employees (`user.accounts@gmail.com` and `breadcrums78@gmail.com`). To use the app, sign in with a Google account whose email is in this table.

Connect as the database application user:

```bash
mysql --user=erp_user --password academic_erp
```

To add an employee to Outreach (which grants the app's administrator role), choose a unique email that the employee will use with Google:

```sql
INSERT INTO Employees (first_name, last_name, email, title, photograph_path, department)
SELECT 'Asha', 'Rao', 'asha.rao@example.com', 'Outreach Coordinator', NULL, department_id
FROM Departments
WHERE name = 'Outreach';
```

Change the sample name, email, and title to the employee's actual details. To add a non-admin employee, use their department name instead of `'Outreach'`. Before removing a record, check which employee it is:

```sql
SELECT employee_id, first_name, last_name, email, department
FROM Employees
WHERE email = 'asha.rao@example.com';
```

Then delete that employee by their unique email:

```sql
DELETE FROM Employees
WHERE email = 'asha.rao@example.com';
```

Do not delete the last Outreach employee unless another Outreach administrator has already been added, or nobody will be able to sign in as an admin. These commands modify employee access in the database, not organisations or HR contacts.

## GitHub and private files

The root `.gitignore` excludes local `.env` files, dependencies, build output, IDE state, logs, and common private key/credential files. Commit `frontend/.env.example`, not `frontend/.env`. Before pushing, review `git status` and `git diff --cached` and ensure they contain no passwords, `JWT_SECRET`, OAuth client secrets, private keys, or personal local configuration. If a secret was ever committed, removing it in a later commit is not enough: revoke or rotate it and remove it from Git history as appropriate.

## Troubleshooting

- Backend startup cannot connect to MySQL: verify MySQL is running and `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` match the local database setup.
- Backend reports a missing/invalid JWT secret: export a fresh `JWT_SECRET` with `openssl rand -base64 48`.
- Google sign-in fails: confirm `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID` match and the OAuth client has `http://localhost:5173` as an authorized origin.
- Sign-in says the employee is unregistered: add the Google account's exact email to `Employees`.

See [VIVA_GUIDE.md](VIVA_GUIDE.md) for the architecture map and demonstration cases.
