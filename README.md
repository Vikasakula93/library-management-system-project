# Library Management System Backend

A Node.js and Express backend for managing library books, members, and borrowing activity. It includes JWT authentication, role-based access control, MongoDB persistence, validation, and centralized error handling.

## Technologies Used

- Node.js 18+
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing
- express-validator for request validation
- dotenv for environment variables
- cors for API access

## Project Structure

```text
library-management-system/
|-- config/
|   `-- db.js
|-- controllers/
|   |-- authController.js
|   |-- bookController.js
|   `-- memberController.js
|-- middleware/
|   |-- authMiddleware.js
|   |-- roleMiddleware.js
|   `-- errorMiddleware.js
|-- models/
|   |-- User.js
|   |-- Book.js
|   `-- Borrow.js
|-- routes/
|   |-- authRoutes.js
|   |-- bookRoutes.js
|   `-- memberRoutes.js
|-- validators/
|   `-- validationRules.js
|-- .env.example
|-- package.json
|-- server.js
`-- README.md
```

## Installation

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

3. Update `.env`:

```env
PORT=5000
DATABASE_URL=mongodb://127.0.0.1:27017/library_management_system
JWT_SECRET=replace_with_a_long_random_secret
```

4. Start the development server:

```bash
npm run dev
```

Or start normally:

```bash
npm start
```

## Authentication Flow

1. A user registers with name, email, password, and optional role.
2. Passwords are hashed with bcrypt before saving.
3. Login verifies the password and returns a JWT.
4. Protected routes require the token in the Authorization header:

```text
Authorization: Bearer YOUR_TOKEN
```

## Roles

- `member`: can view books, borrow books, return books, and view their borrowed books.
- `librarian`: can manage books and members.

## API Endpoints

### Authentication

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a user |
| POST | `/api/auth/login` | Public | Login and receive JWT |

### Books

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/books` | Librarian | Add a book |
| GET | `/api/books` | Authenticated | Get books with optional pagination, search, and category filter |
| GET | `/api/books/:id` | Authenticated | Get one book |
| PUT | `/api/books/:id` | Librarian | Update a book |
| DELETE | `/api/books/:id` | Librarian | Delete a book |
| POST | `/api/books/:id/borrow` | Member | Borrow a book |
| POST | `/api/books/:id/return` | Member | Return a book |

Query examples:

```text
GET /api/books?page=1&limit=10
GET /api/books?search=javascript
GET /api/books?category=Programming
```

### Members

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/members` | Librarian | Get all members |
| DELETE | `/api/members/:id` | Librarian | Delete a member |
| GET | `/api/members/me/books` | Member | Get current borrowed books |

## Request Examples

### Register

```json
{
  "name": "Jane Member",
  "email": "jane@example.com",
  "password": "secret123",
  "role": "member"
}
```

### Login

```json
{
  "email": "jane@example.com",
  "password": "secret123"
}
```

### Add Book

```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "isbn": "9780132350884",
  "category": "Programming",
  "quantity": 5
}
```

## Validation Rules

- Email must be a valid email address.
- Password must be at least 6 characters.
- Book title, author, ISBN, and quantity are required.
- Quantity and available quantity cannot be negative.
- Available quantity cannot exceed total quantity.
- Members cannot borrow the same book twice while it is still borrowed.

## Error Response Format

```json
{
  "success": false,
  "message": "Book not found"
}
```

Validation errors include an `errors` array:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Valid email is required"
    }
  ]
}
```

## Postman Testing Checklist

- Register a member.
- Register a librarian.
- Login as both users.
- Confirm member cannot add, update, or delete books.
- Confirm librarian can add, update, delete, and list books.
- Confirm member can view books.
- Confirm member can borrow an available book.
- Confirm member cannot borrow the same book twice.
- Confirm returning a book updates the borrow record and available quantity.
- Confirm librarian can list members.
- Confirm librarian cannot borrow books.

## Deployment Notes

This backend can be deployed to Render, Railway, or similar Node.js hosting.

1. Push the project to GitHub.
2. Create a new web service on the hosting platform.
3. Set the start command to `npm start`.
4. Add the required environment variables:
   - `PORT`
   - `DATABASE_URL`
   - `JWT_SECRET`
5. Deploy and test the live URL with Postman.

## Submission Checklist

- GitHub repository link containing the source code and this README.
- Published backend URL.
- Screen recording link explaining the features and code walkthrough.
