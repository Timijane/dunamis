DAGC COORDINATED WEBSITE UPGRADE
================================

This ZIP contains the complete website project plus the coordinated upgrade.

Included
--------
1. Navigation synchronised across public pages to match the homepage's current labels and links. Homepage content itself was not edited.
2. Event-based Gallery: admin album creation, event title/description/date, up to 10 uploaded photos, optional Google Drive link, public album cards and individual event route (gallery-event.html?album=ID).
3. Get Involved: volunteer information, three independent Logo & Images slots, volunteer application form and admin inbox.
4. Donations: admin-managed bank accounts displayed publicly. Admin can add/remove accounts; maximum five records.
5. Research & Publications: admin upload for PDF/office documents, optional cover image, title, abstract, category, author/date, publish/draft and public search/download.
6. Adult education registration: form opens WhatsApp with a prefilled application message. Applicant must review and tap Send in WhatsApp.
7. Firestore rules for galleryAlbums, publications and volunteerApplications.
8. Existing Contact & Social Media, existing site features, Firebase configuration and Cloudinary configuration retained.

Install on Termux
-----------------
1. Make a backup of your current project folder before replacing files.
2. Extract this ZIP so the website files (index.html, admin.html, js/, assets/, etc.) are at the project root.
3. Do not copy the outer ZIP folder into the website as a nested folder.
4. Run:
   node --check js/admin.js
   node --check js/app.js
   node --check js/dagc-admin-upgrade.js
   node --check js/dagc-public-upgrade.js
5. Start a local server:
   python -m http.server 8080
   Then open http://127.0.0.1:8080

IMPORTANT FIREBASE RULES STEP
-----------------------------
The updated firestore.rules file is included. These new collections require the rules to be published to the existing Firebase project before their features can work:
- galleryAlbums: public read of published albums; active DAGC admins manage records.
- publications: public read of published documents; active DAGC admins manage records.
- volunteerApplications: public create with field/length validation; only admins can read/update/delete.

Publish rules using your normal Firebase Console / Firebase CLI workflow after reviewing the diff. Do not replace rules in production without checking that your existing deployed rules match the source ZIP.

CLOUDINARY NOTE
---------------
Images upload through the existing unsigned preset to the DAGC folder, using gallery-albums for event images. Research files use Cloudinary raw upload to the publications folder. Confirm the existing unsigned preset permits raw/document uploads. If it rejects raw uploads, enable the relevant resource type in the Cloudinary upload preset or use a suitable document upload preset; do not expose an API secret in browser code.

LIMITS
------
- Gallery: maximum 10 photos per event, 5 MB each.
- Publication document: 15 MB maximum per file.
- Donation accounts: maximum five.
- Volunteer application details are stored in Firestore for admin review.
- WhatsApp registration is not silently sent: the applicant must tap Send.

NOT DEPLOYED
------------
This is a prepared project ZIP. It has not been deployed to Vercel and no live Firebase rules have been published by this package. Test locally, review Firestore rules, then commit/push and deploy through your existing workflow only when ready.
