# Setup guide: RSVPs in Google Sheets + going live on Vercel

About 20 minutes, no coding needed. Do part 1 first, then part 2.

---

## Part 1: The RSVP spreadsheet (Google Sheets)

Every reply from the website lands as a row in a Google Sheet, and a **Dashboard** tab shows
total RSVPs, how many are attending, total guests, declines, a breakdown donut and a pacing chart.

### 1. Create the sheet

1. Go to <https://sheets.new> (signed in to the Google account that should own the RSVPs).
2. Name it something like **Albin & Greeshma RSVPs**.

### 2. Add the script

1. In the sheet, open **Extensions → Apps Script**.
2. Delete everything in `Code.gs`, then paste the whole contents of [`apps-script/Code.gs`](apps-script/Code.gs).
3. On line 13, change `CHANGE-ME-to-a-long-random-string` to your own secret, for example
   `albin-greeshma-7f3k29xq` (any long random text). **Write it down, you need it in Part 2.**
4. Click **Save** (the disk icon).

### 3. Build the dashboard

1. In the function dropdown at the top of the editor, choose **setup**, then click **Run**.
2. Google asks for permission the first time: **Review permissions → choose your account →
   Advanced → Go to (project name) → Allow**. This is your own script, so this warning is expected.
3. Go back to the sheet. You now have a **Responses** tab and a **Dashboard** tab, plus an **RSVP** menu.
   (Use **RSVP → Add a test response** to see the dashboard fill in, then delete that row.)

### 4. Publish it as a web app

1. In the Apps Script editor click **Deploy → New deployment**.
2. Click the gear next to "Select type" and choose **Web app**.
3. Set **Execute as: Me** and **Who has access: Anyone**. (Anyone means the website can reach it;
   nobody can write to it without your secret, and nobody can read the sheet.)
4. Click **Deploy** and copy the **Web app URL** (it ends in `/exec`). **You need it in Part 2.**

> If you ever edit the script later, use **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**
> so the same URL keeps working.

---

## Part 2: Put the website online (Vercel, free)

### Option A: through GitHub (recommended, updates redeploy automatically)

1. Create a new **private** repository on GitHub and upload this folder
   (or from a terminal inside the folder: `git remote add origin <your repo url>` then `git push -u origin main`).
2. Go to <https://vercel.com/new>, sign in with GitHub and **Import** that repository. Framework: Next.js (auto-detected).
3. Before clicking Deploy, open **Environment Variables** and add:

   | Name | Value |
   | --- | --- |
   | `RSVP_SCRIPT_URL` | the `/exec` URL from Part 1, step 4 |
   | `RSVP_SECRET` | the secret you wrote down in Part 1, step 2 |

4. Click **Deploy**. In about a minute you get a link like `albin-greeshma.vercel.app`.

### Option B: straight from your computer

```bash
npm install
npx vercel            # log in, accept the defaults
npx vercel env add RSVP_SCRIPT_URL
npx vercel env add RSVP_SECRET
npx vercel --prod
```

### 3. Test it end to end

1. Open the live site, scroll to **Will you join us?** and send a test reply.
2. Check the **Responses** tab in the sheet: the row should appear within a few seconds.
3. Delete the test row.

If the form says it couldn't save: in Vercel open **Deployments → (latest) → Functions / Logs** and look for lines
starting with `[rsvp]`. The usual causes are a typo in the secret, or the web app not set to **Anyone**.

### Optional: a nicer address

In Vercel **Settings → Domains** you can rename the free address (e.g. `albinandgreeshma.vercel.app`)
or connect a domain you buy (around ₹800–1,000 a year for a `.com`).

---

## How replies behave

- **Same person changes their mind** on the same phone/browser: the form shows "Welcome back" and their
  new answer **replaces** their earlier row (no double counting).
- **Same person on a different phone** creates a second row. Scan the Responses tab before the day and delete duplicates.
- Guests who decline are stored with 0 guests, so "Total guests" only counts people coming.
- Names starting with `=`, `+`, `-` or `@` are stored as plain text so they can't run as formulas.
