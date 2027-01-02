# TiffinTrack
## Smart Tiffin Meal Plan and Billing System

TiffinTrack is a web-based meal management platform developed to simplify the interaction between students and local tiffin or mess providers.

It replaces informal WhatsApp communication and handwritten records with a centralized system for managing meal subscriptions, meal skips, daily menus, serving records, notifications, billing and payments.

## Team Members

- **Prajakta B. Jagtap** - Roll No. 2601080
- **Juie S. Khadtare** - Roll No. 2601100

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, HTML, CSS, JavaScript |
| Frontend Build Tool | Vite |
| Backend | Python, Django, Django REST Framework |
| Authentication | JWT (JSON Web Tokens) |
| Database | MySQL |
| API Communication | REST API |
| Version Control | Git and GitHub |

## User Roles

### 1. Student
- Register and log in.
- Browse available tiffin providers and meal plans.
- Enroll in meal plans.
- View daily and weekly menus.
- Skip individual meals before the provider's cutoff time.
- Submit emergency same-day cancellation requests.
- View meal status and billing details.
- Receive notifications about cancellation requests.

### 2. Tiffin Provider
- Register and manage business profile.
- Wait for administrator approval before accessing management features.
- Create and manage meal plans.
- Set separate breakfast, lunch and dinner skip cutoff times.
- Publish daily menus and repeating weekly menus.
- Manage holidays.
- View student meal records and mark eligible meals as served.
- Review emergency cancellation requests.
- Generate monthly bills and record Cash or UPI payments.

### 3. Administrator
- Manage the system through the Django administration interface.
- Review and manage provider approval.

## Main Features

1. **Authentication and Authorization:** Role-based access for students, providers and administrators using JWT authentication.

2. **Meal Plans and Enrollment:** Providers create meal plans, and students can enroll in available plans.

3. **Meal Skip Management:** Students can skip individual meals before the provider's configured cutoff time.

4. **Emergency Cancellation:** Students can submit same-day emergency cancellation requests for provider review.

5. **Daily and Weekly Menus:** Providers can publish date-specific menus and repeating weekday menus. Daily menus override weekly menus for matching dates.

6. **Holiday Management:** Providers can declare holidays when their service is unavailable.

7. **Meal Serving Records:** Providers can view scheduled student meals and update eligible meals as served.

8. **Billing and Payments:** Monthly bills are calculated using served meals. Providers can record Cash and UPI payments.

9. **Notifications:** Students and providers receive notifications about relevant cancellation request updates.

## Project Structure

```text
TiffinTrack/
|
|-- backend/
|   |-- accounts/
|   |-- providers/
|   |-- meals/
|   |-- enrollments/
|   |-- billing/
|   |-- notifications/
|   |-- config/
|   |-- manage.py
|   |-- requirements.txt
|
|-- frontend/
|   |-- src/
|   |-- public/
|   |-- package.json
|
|-- README.md
```

## Installation and Setup

### Prerequisites

- Python 3.12 or compatible version
- Node.js and npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/jagtap-prajakta/TiffinTrack.git
cd TiffinTrack
```

### 2. Configure the MySQL Database

Create a MySQL database named:

```sql
CREATE DATABASE tiffintrack;
```

Configure the database connection and required environment variables in the backend `.env` file according to the Django settings.

Do not upload the `.env` file or database passwords to GitHub.

### 3. Set Up the Backend

Open a terminal in the project directory:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Apply database migrations:

```bash
python manage.py migrate
```

Create an administrator account:

```bash
python manage.py createsuperuser
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend default address:

`http://127.0.0.1:8000/`

### 4. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend default address:

`http://localhost:5173/`

## Testing and Build

Check the Django backend:

```bash
python manage.py check
```

Create