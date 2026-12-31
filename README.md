# SecureAuth

**Full-stack authentication with email verification and JWT**  
Built by **SRIPANEETH SRI** · Java · Spring Boot · Spring Security · MySQL · React

SecureAuth lets users create an account, verify their email with a six-digit code and sign in. If the code expires, they can request a new one without starting registration again.

![SecureAuth sign-in form with links to registration and password recovery](docs/screenshots/login.webp)

[Backend highlights](#backend-highlights) · [API reference](#api-reference) · [Run locally](#run-locally-on-windows) · [Manual checks](#manual-checks)

<details>
<summary><strong>View registration, email verification and account access</strong></summary>

| Create an account | Verify the six-digit code |
| --- | --- |
| ![Registration form](docs/screenshots/register.webp) | ![Email verification and resend option](docs/screenshots/verify-email.webp) |

After verification, the account overview displays the signed-in user's role.

![Account overview showing the USER role](docs/screenshots/account.webp)

</details>

<details>
<summary><strong>View password recovery</strong></summary>

| Request a reset code | Choose a new password |
| --- | --- |
| ![Forgot password form](docs/screenshots/forgot-password.webp) | ![Reset form with email, OTP and new password fields](docs/screenshots/reset-password.webp) |

</details>

## Backend highlights

| User action | What the Java backend does | Explore the code |
| --- | --- | --- |
| Create an account | Hashes the password with BCrypt and stores the account as unverified in MySQL. | [Registration logic](src/main/java/com/example/secureauth/service/AuthServiceImpl.java) |
| Verify an email | Checks the code, its expiry and whether it has already been used before marking the account as verified. | [Verification record](src/main/java/com/example/secureauth/entity/EmailVerification.java) |
| Access a protected route | Processes the JSON Web Token (JWT) through the Spring Security filter chain. | [JWT filter](src/main/java/com/example/secureauth/security/JwtAuthenticationFilter.java) · [Security configuration](src/main/java/com/example/secureauth/config/SecurityConfig.java) |
| Submit an invalid or expired code | Handles invalid and expired codes as separate errors so the client can guide the user. | [Exception handler](src/main/java/com/example/secureauth/exception/GlobalExceptionHandler.java) |

## How the pieces fit together

The [React client](secureauth-frontend/src/api/authApi.js) sends requests through the Vite development proxy. The [Spring Boot controller](src/main/java/com/example/secureauth/controller/AuthController.java) maps each request to an authentication service. The service uses [Spring Data JPA repositories](src/main/java/com/example/secureauth/repository/) to store account and verification records in MySQL and an [email service](src/main/java/com/example/secureauth/service/EmailServiceImpl.java) to deliver codes.

**Password recovery** spans the [forgot password page](secureauth-frontend/src/pages/ForgotPasswordPage.jsx), the [reset form](secureauth-frontend/src/pages/ResetPasswordPage.jsx) and a dedicated [reset token model](src/main/java/com/example/secureauth/entity/PasswordResetToken.java).

## API reference

For registration and sign-in, send JSON requests with `Content-Type: application/json`. The fields below describe the request body.

| Method | Path | Fields |
| --- | --- | --- |
| POST | `/api/auth/register` | `name`, `email`, `password` |
| POST | `/api/auth/verify-email` | `email`, `otp` |
| POST | `/api/auth/resend-otp` | `email` |
| POST | `/api/auth/login` | `email`, `password` |

## Run locally on Windows

The backend uses Spring Boot 4.1.4 and targets Java 21. Install a compatible JDK, MySQL and Node.js with npm. The repository includes the Maven wrapper. Run the commands below in Command Prompt from the repository root.

### 1. Prepare MySQL

Run this statement in your MySQL client.

```sql
CREATE DATABASE IF NOT EXISTS secureauth;
```

Use a local database account with permission to create and update tables in this database.

### 2. Configure the backend

For a fresh clone, create the local configuration file. Skip this copy if you already have a working file.

```bat
copy /-Y src\main\resources\application-example.properties src\main\resources\application.properties
```

Edit `src/main/resources/application.properties` locally.

| Setting | Local value |
| --- | --- |
| `spring.datasource.url` | Check the MySQL host, port and database name |
| `spring.datasource.username`, `spring.datasource.password` | Local database credentials |
| `spring.mail.username`, `spring.mail.password` | Sender Gmail address and a [Google app password](https://myaccount.google.com/apppasswords) |
| `jwt.secret` | A fresh random signing key compatible with the backend's JWT algorithm and encoding |

Keep real credentials out of the example files and frontend. Commit only the templates.

### 3. Start Spring Boot

```bat
mvnw.cmd spring-boot:run
```

Leave this terminal running. Check the startup log for the server port.

### 4. Start the frontend

Open a second terminal at the repository root. Skip the copy if a local `.env` already exists.

```bat
cd secureauth-frontend
copy /-Y .env.example .env
npm ci
npm run dev
```

Open the local URL printed by Vite. Keep `VITE_API_BASE_URL=/api` and check that the proxy target in [vite.config.js](secureauth-frontend/vite.config.js) matches the Spring Boot server address.

## Manual checks

Use an inbox you control. These checks cover the sign-up flow and two common failure cases.

| Try this | Expected result |
| --- | --- |
| Register, enter the emailed code and sign in. | Verification succeeds and the account can sign in. |
| Submit the same verification code a second time. | The backend rejects the reused code. |
| Let a fresh code expire, then request a replacement. | The expired code fails and the new code verifies the account. |
| Reset a test account password and sign in again. | The old password fails and the new password succeeds. |

