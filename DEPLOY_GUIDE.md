# Putting StressScreen AI on Hugging Face

The site is a free **Static Space** on Hugging Face. No server code is needed, and nothing the student enters is saved.

## 1. Create the Space

(If the Space already exists under the old name `StressScreen`, rename it instead: Space → **Settings** → **Rename or transfer this space** → `StressScreen-AI`. Files and history stay; the links change to the ones in step 3.)

1. Log in at huggingface.co.
2. Click your profile picture (top right) → **New Space**.
3. Fill in:
   - **Space name:** `StressScreen-AI` (a Space name cannot contain spaces)
   - **License:** leave empty or choose one
   - **Select the Space SDK:** **Static** (then the blank template)
   - **Space hardware:** the free option
   - **Visibility:** **Public** (so anyone can open the link)
4. Click **Create Space**.

## 2. Upload the files

1. In the new Space, open the **Files** tab → **Add file** → **Upload files**.
2. Drag in these 8 files from `11_Website`:

   `index.html`, `styles.css`, `app.js`, `model.js`, `model_two_stage.json`, `config.js`, `favicon.svg`, `README.md`

   (`DEPLOY_GUIDE.md` does not need to be uploaded.)
3. Write a short commit message, for example "StressScreen AI website", and click **Commit changes to main**. `README.md` replaces the Space's default one; that is expected.

## 3. Check the site

Wait about a minute, then open the **App** tab (or the link `https://huggingface.co/spaces/shahriar-hasan/StressScreen-AI`, or the site itself at `https://shahriar-hasan-stressscreen-ai.static.hf.space`) and:

1. Answer the 14 screening questions and press **See my screening result**: a popup and a Normal, At risk or High risk result appear.
2. Take the DASS-21 test: three level cards appear.

## Changing contact details

Edit `config.js` (the text of the three support cards: someone you trust, a professional, and the 999 emergency number), then upload it again. Every page reads from this file. The site name is also set there (`siteName`).

## When the model changes

Run `10_Final_System/Final_Hierarchical_System.ipynb` again. It writes a new `models/model_two_stage.json`. Copy it into `11_Website` and upload it to the Space.
