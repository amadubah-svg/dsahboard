# Deploy the dashboard on Vercel (reads your Google Sheets)

## 1. Let the dashboard read your Google Sheets (one time, about 10 minutes)
1. Go to console.cloud.google.com and create a project (any name).
2. Search for "Google Sheets API" and click Enable.
3. Go to IAM & Admin > Service Accounts > Create service account. Name it "dashboard-reader". Skip the optional steps.
4. Click the new account > Keys > Add key > Create new key > JSON. A file downloads. Keep it private.
5. Open that file and copy the "client_email" value (it looks like dashboard-reader@yourproject.iam.gserviceaccount.com).
6. Open each of the five trackers in Google Sheets > Share > paste that email > role **Viewer** > Send.

Each tracker must be a real Google Sheet. If you see a green ".XLSX" badge next to the file name,
use File > Save as Google Sheets, share the new sheet with the email above, and put its new ID in
the environment variable for that tracker (step 3 below).

## 2. Put the project on Vercel
Option A, with GitHub (no commands):
1. Create a new empty GitHub repository and upload every file in this folder (except node_modules).
2. On vercel.com choose Add New > Project > import that repository > Deploy.

Option B, with a command line on your computer (needs Node.js):
    cd vercel-dashboard
    npx vercel --prod

## 3. Add the settings in Vercel
Project > Settings > Environment Variables. Add these, then go to Deployments > the three dots > Redeploy.

| Name | Value |
|---|---|
| GOOGLE_SERVICE_ACCOUNT_JSON | The whole contents of the JSON key file from step 1.4 |
| DASHBOARD_PASSWORD | A password for your team. The browser asks for it. The user name can be anything |
| SHEET_SOLARGEN, SHEET_BIOLITE, SHEET_IONA, SHEET_SOLARUN, SHEET_KOOLBOKS | Optional. The sheet IDs are already built in. Only add these if an ID changes |

## 4. Use it
Open your Vercel address. It re-reads the sheets when opened, every 2 minutes after that, and when you click
"Refresh now". The Management report (weekly and monthly, CSV and PDF) is at the bottom of the page.
