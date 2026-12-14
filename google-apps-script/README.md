# Greeting log in Google Sheets: setup

Each time someone taps **Generate My Greeting**, the website adds one row to a private Google Sheet:

| From | To | Language | Message | Time |
|---|---|---|---|---|
| Sehan | John | English | May this Christmas bring peace… | 2026-12-14 18:42:05 |

- The time is created by Google in Sri Lankan time (Asia/Colombo).
- Nothing else is collected: no IP address, device, email, phone number or the image and video files.
- If Google is unavailable, greetings are still made, saved and shared normally. Customers never see an error.

## Before you start

- You need a Google account that is allowed to create Apps Script web apps.
- If your organisation restricts this, ask the Google Workspace admin.
- Use an organisation account, so the sheet and script belong to SLIC rather than to one person.

## Set up (one time)

1. **Create the sheet.**
   1. Go to Google Sheets and create a blank spreadsheet, for example *SLIC Christmas Greetings 2026*.
   2. Copy its ID from the address bar. The ID is the long code between `/d/` and `/edit`.
2. **Open Apps Script.** In the spreadsheet, choose **Extensions → Apps Script**.
3. **Add the code.**
   1. Delete what is in `Code.gs`.
   2. Paste in the whole of [Code.gs](Code.gs) from this folder.
   3. Save.
4. **Add the spreadsheet ID.** Use either method:
   - In `Code.gs`, replace `PASTE_YOUR_SPREADSHEET_ID_HERE` with the ID.
   - Or go to **Project Settings → Script Properties**, add `SPREADSHEET_ID`, and paste the ID as its value.
5. **Set the time zone.**
   1. In **Project Settings**, set **Time zone** to **(GMT+05:30) Colombo**.
   2. In the spreadsheet, choose **File → Settings → Time zone** and pick Colombo too. The script already writes times in Colombo time; this keeps the sheet consistent.
6. **Create the worksheet.**
   1. In the editor, select the function `setupSheet` in the toolbar and click **Run**.
   2. Approve the permission prompt.
   3. Check the result: a tab named **GreetingGenerations** appears, with bold headings and every column set to plain text. Running it again is safe, because existing rows are kept.
7. **Deploy.**
   1. Click **Deploy → New deployment**.
   2. Click the gear icon and choose **Web app**.
   3. Set **Execute as** to **Me**.
   4. Set **Who has access** to **Anyone**. If your Workspace policy does not allow this, the admin must permit it, because the public website needs to reach it.
   5. Click **Deploy**.
8. **Copy the web app URL.** It ends in **/exec**. Don't use the `/dev` URL.
9. **Add the URL to the website.**
   1. In [js/config.js](../js/config.js), set `sheetsURL:'https://script.google.com/macros/s/…/exec'`.
   2. Publish the website again.
10. **Test it.**
    1. Open the live website and make a greeting in each language.
    2. Check that each greeting adds exactly one row.
    3. Check that the Sinhala and Tamil text appears correctly.
    4. Check that the time matches Sri Lankan time.

## Updating the script later

If you change `Code.gs`:

1. Choose **Deploy → Manage deployments**.
2. Click the pencil icon on the existing deployment.
3. Under **Version**, choose **New version**.
4. Click **Deploy**.

Doing it this way keeps the **same /exec URL**, so the website doesn't need changing. Choosing **New deployment** instead would create a new URL.

## Privacy and security

- **Access:** keep the spreadsheet private and share it only with the SLIC staff who need it.
- **Write-only endpoint:** the web app can only add rows. It has no way to read, change or delete them.
- **Rejected submissions:** the script turns away anything that doesn't match exactly:
  - the language must be English, Sinhala or Tamil;
  - the message must not be empty and must be 600 characters or fewer;
  - names must be 30 characters or fewer;
  - requests larger than 4 KB are rejected.
- **Formula protection:** every cell is stored as plain text. A name beginning with `= + - @` is stored with a leading apostrophe, so it can never run as a formula.
- **Customer notice:** the website shows a short line under the format choice saying that the names and chosen wish are recorded for the campaign.

## How the website sends it

[js/greeting-logger.js](../js/greeting-logger.js) sends a plain form POST with `from`, `to`, `language` and `message`. It uses no custom headers, so the browser doesn't need any special cross-site permission. This works in Safari, Chrome, Edge and Firefox.

- **Unconfirmed sends:** the browser can't read Google's reply to this kind of request, so the website treats a send as unconfirmed. The sheet is the only proof that a row arrived.
- **No retries:** a retry could create a duplicate row.
- **Duplicates:** the request is sent once per accepted tap of the Generate button. Double taps, Try Again, saving and sharing don't send another one.
