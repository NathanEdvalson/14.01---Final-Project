# CS208 Full Stack Final Project by Nathan Edvalson

## Project Description

This is my full-stack application for the CS 208 Final Project, built from a provided template. The project consists of four webpages, Home (the main page), Menu (contains an embedded pdf), About Us (lists information), and Customer Comments (contains comment list and submission form).

The application uses Express for the backend and MariaDB (MySQL) for the
database. Please read the following instructions carefully because some of the
setup only needs to be done once.

## Setup Instructions

### Install the Database

To set up the database, run the `install_db.sh` script in the setup_scripts
directory. This script will install MariaDB and start the server running. You
only need to run this script once per Codespace.

```bash
./setup_scripts/install_db.sh
```

Use the following for questions that the script asks:

- Switch to unix socket authentication [Y/n] n
- Change the root password? [Y/n] Y
	- Set the password to 12345
- Remove anonymous users? [Y/n] Y
- Disallow root login remotely? [Y/n] Y
- Remove test database and access to it? [Y/n] Y
- Reload privilege tables now? [Y/n] Y

### Create the Database Tables

Create the initial tables by running the following command:

```bash
sudo mysql -u root -p < ./setup_scripts/create_demo_table.sql
```

### Install Dependencies

Install the required dependencies using npm:

```bash
npm install
```

### Run the Application

Start the application using the following command:

```bash
npm start
```

### Access the Application

On Codespaces, you can access the application by forwarding port 3000. Open the
forwarded port in your browser to view the application.

## Design Decisions

### 1. Embedded PDF Menu

The menu page uses an HTML <object> element to display the menu PDF directly within the website.

This allows visitors to view the menu without navigating away from the app.

A fallback download link is provided for browsers that do not support embedded PDF viewing, ensuring that the menu remains accessible.

### 2. Separate Routes for Each Website Section

The app separates its pages into individual Express routers:

- / – Home page
- /menu – Menu page
- /about – About Us page
- /comments – Customer Comments page

This structure keeps page-specific functionality organized and prevents the main application file from becoming unnecessarily complicated.

This decision also makes the app easier to expand. Additional pages or functionality can be implemented in separate route files without significantly changing app.js.

### 3. Input Validation and XSS Protection

User-submitted comments are validated on the server before being inserted into the database.

The application:

- Rejects empty comments.
- Limits comments to 500 characters.
- Trims unnecessary whitespace.
- Escapes HTML-sensitive characters before storing comments.
- Uses parameterized SQL queries to prevent SQL injection.

These decisions help protect the application against malicious input and ensure that submitted comments follow the expected format.

## Edge Cases

This application accounts for several potential error states, as specified in project requirements.

| Edge Case | How It Is Handled |
| :--- | ---: |
| Empty comment submission | The server checks whether the submitted value is a string and whether it contains non-whitespace characters. Invalid submissions are redirected back to the comments page with an error message. |
| Comment exceeds 500 characters | The server checks the trimmed comment length against MAX_COMMENT_LENGTH. Comments exceeding the limit are rejected with an explanatory message. |
| Invalid comment input type | The server verifies that the submitted comment is a string before attempting to process it. |
| Database insertion failure | The database callback logs the error and redirects the user to the comments page with a message asking them to try again. |
| Database error while counting comments | The application logs the error, displays a friendly error message, and renders the comments page without comments. |
| Database error while retrieving comments | The application displays an error message instead of attempting to render unavailable results. |
| Unexpected error during comment creation | A try/catch block handles synchronous errors and redirects the user with a general error message. |
| Unexpected error while loading comments |	The application logs the error and responds with a server error message. |
| No comments available | The comments page displays a message indicating that no comments have been posted yet. |
| Invalid or negative pagination number | The requested page is parsed and constrained to a minimum of page 1. |
| Pagination beyond the last page | The requested page is limited to the actual last page, preventing users from navigating to nonexistent comment pages. |
| Browser does not support embedded PDFs | The menu page provides a direct download link as a fallback. |
| Requested page does not exist | Express forwards a 404 error to the application's centralized error handler, which renders error.pug. |

## Challenges & Learnings

### 1. Implementing Database Pagination
#### Challenge:

Displaying all customer comments at once is inefficient, ugly, and against project requirements.

#### What was tried:

Retrieving every comment and filtering the results in the application required unnecessary data transfers and additional processing.

#### Solution:

Pagination was implemented directly through SQL using LIMIT and OFFSET.

The application first retrieves the total number of comments using COUNT(*). It then calculates the total number of pages based on the configured page size of 10 comments.

The requested page is also checked against the available page range to prevent invalid pagination requests.

Comments are sorted by created_at DESC, id DESC, ensuring that newer comments appear first and providing a consistent secondary sort order when timestamps match.

### 2. Maintaining Consistent Page Layouts
#### Challenge:

Creating multiple pages with the same branding and navigation leads to duplicated code and inconsistent styling if each page is built independently.

#### What was tried:

Creating separate page layouts required repeating the navigation bar, logo, and shared HTML structure in every template.

This made future design changes more time-consuming and increase the likelihood of inconsistencies.

#### Solution:

More extensive use of Pug template inheritance with a shared layout.pug file, where each page extends the shared layout and defines its own content through a block content section.

The shared CSS file also centralizes styling decisions.

## Citations

Extensive use of StackOverflow and [Express JS Guides](https://expressjs.com/en/5x/guide/) was made in the creation and debugging of this project. Additional assistance came from Google AI and the [OWASP Cross Site Scripting Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html).