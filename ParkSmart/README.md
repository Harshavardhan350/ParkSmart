# ParkSmart | Harshavardhan Kurapati
CSCI-6655-01 · Web-Database Application Development

I built this class demo to answer a simple question before class. Which lot has a space I can reserve? The 36 spaces are fictional. No campus sensors or real parking accounts are connected.

## Run on Windows
1. Install Node.js 24 with npm. Extract the ZIP first. Open the ParkSmart folder in VS Code. In Terminal choose Command Prompt if PowerShell blocks npm scripts.
2. Check that the folder contains package.json, start.js, express and vue. Run these commands from that folder.

    npm run setup
    npm start

3. Keep that terminal open. Visit http://localhost:5173 and http://localhost:3000/api in separate tabs. Stop both servers with Ctrl+C. Next time just run npm start.
4. Without a database, practice data resets each time you stop the server. To demonstrate MongoDB, follow the next section. The terminal must say Connected to MongoDB.
5. Run npm test for isolated API tests. Run npm run build to create vue/dist. The standalone folders each have a README.

## Connect MongoDB
Create a dedicated Atlas database user with read/write access only to parksmart. Allow your development IP in Atlas. For hosting, allow the backend service's outbound addresses as needed. Copy the driver connection string into express/.env using express/.env.example as the template. Replace the database password placeholder with the URL-encoded password. Leave DB_NAME as parksmart. For a local MongoDB server use MONGODB_URI=mongodb://127.0.0.1:27017 instead. Restart the server. It inserts missing records in parksmart.spaces without replacing existing reservations. Confirm a booking by looking up its _id in the collection and refreshing the browser.

Never share .env, database passwords or private keys. The only frontend environment variable is the public API URL. If startup fails, check credentials, network access, the local ports and the exact .env filename.

## Publish after confirming the course requirements
1. Create an empty GitHub repository. Commit the contents of ParkSmart with the .gitignore files, excluding .env, node_modules and dist. Check the staged files before committing. Push the project and give the instructor access. Submit the actual repository URL, not the ZIP link.
2. If your instructor allows a Node web service, connect the repository to a host such as Render. Use root directory express, build command npm ci and start command npm start. Set MONGODB_URI, DB_NAME=parksmart, NODE_ENV=production and CLIENT_ORIGIN to the exact frontend origin without a trailing slash. During a local frontend demo use http://localhost:5173. Let the host set PORT. Open the public HTTPS address with /api appended. Check for 36 JSON objects in a private window. This is the API link for Canvas.
3. Set VITE_API_URL in vue/.env to that full HTTPS /api link and restart Vue. For a hosted frontend use root vue, build npm ci && npm run build, output dist, and set VITE_API_URL in the build environment. Update CLIENT_ORIGIN on the server to the HTTPS frontend origin. Redeploy and test reserve, refresh and cancel in the published app.
4. If your class requires a specific provider or serverless function format, follow that rubric. This backend runs as a Node web service. Static hosting alone cannot run server.js.

## How the files fit together
App.vue requests data and keeps the active lot, filter and selection. LotMap passes one space at a time to SpaceCard through props. A click emits the ID back to the parent. BookingPanel emits book or cancel. The server checks booking ownership and availability, then sends back the updated record. No available-space counts are hardcoded in Vue.

The browser stores a random booking key. This is a prototype without user accounts. Anyone with that browser profile can manage its reservations. Clearing local storage loses the ability to cancel until the reservation expires. Multiple bookings per browser are possible. Occupied spaces are fixed examples. Release happens on the next API request after expiration. An open page requests data every five seconds.

## Before submission
The screenshot lists assignment titles only. Verify the full specification, hosting rules, upload formats, policy on assisted work and presentation length with the instructor. Do not submit practice notes as project source. Read and adapt the code so you can explain each part.
