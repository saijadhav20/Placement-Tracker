README
 · MD
# Placement Tracker
 
A MERN app that keeps job and internship applications in one place.
 
## Project description
During placement season it is easy to lose track of where you applied, what stage each application is at, and when the next test or interview is. Placement Tracker records all three.
 
## Features
- Add and delete applications, with a confirmation before deleting
- Status tracking: Applied, Online test, Interview, Offer, Rejected
- Search by company and filter by status
- Next test or interview date and notes
- Validation in the browser and on the server, with readable error messages
 
## Technologies and architecture
| Layer | Technology |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Testing | Node test runner, Supertest |
 
```mermaid
flowchart LR
  A[React app] -->|JSON over /api| B[Express routes]
  B --> C[Mongoose model]
  C --> D[(MongoDB)]
  B -. errors .-> E[Error handler]
```
 
    server/src/models       schema and validation
    server/src/routes       REST endpoints
    server/src/middleware   central error handling
    server/tests            API tests
    client/src              App, api.js and components
 
### API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/applications?status=&q= | List, filter, search |
| POST | /api/applications | Create |
| PATCH | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |
 
## Installation and execution
Requirements: Node.js 22 or later, and MongoDB (running locally, or a MongoDB Atlas connection string).
 
Start the backend:
 
    cd server
    npm install
    cp .env.example .env      # Windows: copy .env.example .env
    npm start
 
For Atlas, set `MONGO_URI` in `.env`. Do not commit that file.
 
In a second terminal, start the frontend:
 
    cd client
    npm install
    npm run dev
 
Open http://localhost:5173.
 
## Screenshots
Captured from the running app with sample data.
 
**All applications**
 
![All applications](docs/screenshots/dashboard.png)
 
**Filtered by status**
 
![Filtered by Interview](docs/screenshots/filter.png)
 
**Server unreachable**
 
![Error message](docs/screenshots/error.png)
 
## Testing
With local MongoDB running:
 
    cd server
    npm test
 
The tests use a separate `placement_tracker_test` database and drop it afterwards. Set `TEST_MONGO_URI` to use another server, and never point it at real data.
 
| Check | How | Result |
|---|---|---|
| Create, filter, search, update, delete | API test | Passed |
| Missing fields, bad status or date, malformed JSON, bad id, unknown route | API test | Passed |
| Add, change status, filter, delete at phone width | Scripted browser run | Passed |
 
The browser script is not included in the repository.
 
## Known limitations
- No login or per-user data, so it should not be deployed publicly as is
- Company, role, date and notes can be changed through the API but not yet in the UI
- No pagination, and the list is ordered by creation time, not by upcoming date
- No automated frontend tests
- No production setup for serving the built frontend

## Code0 usage experience

### Activity 1: review of the API routes
- Prompt: "Review server/src/routes/applications.js for validation and security gaps."
- How Code0 helped: Flagged potential gaps in `server/src/routes/applications.js` around request body whitelisting on `POST`/`PATCH`, Mongoose `ObjectId` casting on `:id`, query parameter sanitization for `status` and `q` (including regex escaping if regex search is used), and payload size/error-leakage boundaries.
- What I verified: Inspected `server/src/routes/applications.js`, `server/src/models/`, and `server/src/middleware/` to confirm which checks were already enforced at the schema/error-handler layer versus route level.
- Outcome: Applied only the confirmed fixes needed for this scope and re-ran `npm test` in `server/` to confirm no regressions.

### Activity 2: validation tests
- Prompt: "Add API tests for over-length company, role and notes."
- How Code0 helped: Drafted Node test runner + Supertest cases under `server/tests/` targeting boundary lengths for `company`, `role`, and `notes`, verifying `400` validation responses and ensuring no partial records remained in `placement_tracker_test`.
- What I verified: Ran `npm test` from `server/` against a local/test MongoDB instance (`TEST_MONGO_URI` isolated from real data) and confirmed the test database was dropped after completion.
- Outcome: Added and passed the over-length field validation tests alongside the existing CRUD and malformed-input checks.

### Activity 3: editing in the UI
- Prompt: "Let users edit company, role, date and notes using the PATCH endpoint."
- How Code0 helped: Proposed an edit state/form flow in `client/src` wired to `updateApplication` in `api.js` (`PATCH /api/applications/:id`), keeping client-side validation messages aligned with server responses.
- What I verified: Manually tested editing `company`, `role`, `date`, and `notes` at desktop and phone widths in `http://localhost:5173`, confirming persistence across reloads and readable errors on invalid input.
- Outcome: Users can now update full application details from the UI, closing that known limitation.

### Activity 4: sort by upcoming date
- Prompt: "Show applications with upcoming dates first and explain the change."
- How Code0 helped: Suggested a deterministic sort comparator/query order putting nearest upcoming test/interview dates first while pushing missing or past dates to the end (with creation time as tie-breaker), and explained the trade-offs vs. MongoDB index sorting.
- What I verified: Checked mixed records (upcoming dates, past dates, and null/empty dates) in the UI and API responses to confirm ordering stayed predictable.
- Outcome: Updated the list ordering to prioritize upcoming dates and documented the remaining pagination limitation.

### Overall experience
- What worked well: Fast, targeted diffs across Express routes, Supertest cases, and React/Vite components when prompts referenced exact file paths and existing API contracts.
- What needed correction: Double-checked suggested validation rules and edge cases (such as null dates, invalid IDs, and error shapes) against the actual Mongoose schema and central error middleware rather than accepting edits blindly.