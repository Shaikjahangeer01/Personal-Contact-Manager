# Personal Contact Manager

A full-stack web application to store and manage personal contacts in one
place. Built with a **React** frontend, a **Spring Boot** REST API and a
**MySQL** database.

## Features
- Add a contact (name, phone, email, company, address, notes)
- View all contacts in a table
- Search contacts by name
- Edit contact details
- Delete contacts
- Input validation (name and phone are required)

## Tech Stack
| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React, Vite, Axios                      |
| Backend    | Java 21, Spring Boot, Spring Data JPA   |
| Database   | MySQL (single `contacts` table)         |
| Tools      | Maven, Postman, Git                     |

## Architecture
```
React (UI)  →  Spring Boot REST API  →  MySQL
```

## API Endpoints
| Method | Endpoint             | Description        |
|--------|----------------------|--------------------|
| GET    | `/api/contacts`      | Get all contacts (optional `?search=`) |
| GET    | `/api/contacts/{id}` | Get one contact    |
| POST   | `/api/contacts`      | Add a contact      |
| PUT    | `/api/contacts/{id}` | Update a contact   |
| DELETE | `/api/contacts/{id}` | Delete a contact   |

## Getting Started

### Prerequisites
- JDK 21
- Maven
- Node.js (LTS)
- MySQL

### 1. Database
```sql
CREATE DATABASE projects;
```
The `contacts` table is created automatically by Hibernate on first run.

### 2. Backend
```bash
cd contactmanager
```
Open `src/main/resources/application.properties` and set your MySQL
username and password, then run:
```bash
mvn spring-boot:run
```
The API starts at `http://localhost:7777`.

### 3. Frontend
```bash
cd contact-ui
npm install
npm run dev
```
Open `http://localhost:5173`.

## Future Enhancements
- User login with JWT authentication
- Contact groups and favorites
- Import/export contacts (CSV)
- Pagination and sorting

## Author
[GitHub](https://github.com/Shaikjahangeer01)
