# DAGC Website — Deployment & Configuration Guide

## 1. Project configuration
The supplied Firebase web configuration has been added to `js/firebase-config.js`:
- Project: `trianglepay-3e3c6`
- Auth domain: `trianglepay-3e3c6.firebaseapp.com`

The reference ZIP's Cloudinary settings were inspected and reused as requested:
- Cloud name: `dmbjrohtn`
- Unsigned upload preset: `pelumi`
- Upload folder: `dagc` (DAGC-specific folder within the same Cloudinary account)

The Cloudinary upload preset is browser-visible because it is unsigned. Confirm that the preset has appropriate upload restrictions (allowed formats, file size, and folder restrictions). Never put a Cloudinary API secret in frontend code.

## 2. Enable Firebase Authentication
1. Open Firebase Console for project `trianglepay-3e3c6`.
2. Open Authentication → Sign-in method.
3. Enable Email/Password.
4. Add the initial administrator under Authentication → Users → Add user. Use an organisation-controlled email and a strong unique password.
5. Copy the new user's UID.

## 3. Create the administrator role
In Firestore Database, use the `adminUsers` collection. Create a document whose document ID is exactly the administrator UID and add these fields:

```json
{ "uid": "AUTH_USER_UID", "role": "admin", "status": "active", "isPrimaryOwner": true }
```

The dashboard verifies `adminUsers/{uid}` and requires `role == "admin"` and `status == "active"`. Do not allow public self-registration or client-side role promotion. Add additional administrators only through a trusted project owner.

## 4. Apply Firestore rules
Open Firestore → Rules and publish the contents of `firestore.rules`. The rules provide:
- Public read access to the `siteSettings/public` document; only admins can change it.
- Public read access only to published content and active media/forms.
- Admin-only writes to content collections.
- Public create-only access for contact inquiries and valid active-form submissions.
- Public comment creation on published articles; comments appear immediately, while administrators can hide or delete them.
- Public article-like creation and reading.
- Admin-only access to read submissions, inquiries and the complete comment moderation queue.
- No user ability to grant themselves an admin role.

Review and test these rules in Firebase Rules Playground before production use.

## 5. Cloudinary setup
The existing `pelumi` preset was found in the supplied reference website's administrator code and setup document. Verify in Cloudinary that it is still enabled and unsigned uploads are permitted. Uploads from the DAGC dashboard are directed to folder `dagc`. Existing SPAC assets are not copied or overwritten.

## 6. Deploy
Upload the contents of this folder to your static host (Vercel, Netlify, GitHub Pages or another static host). Keep the folder structure intact. The homepage is `index.html`; admin is `admin.html`. HTTPS is required for authentication and form handling.

## 7. Admin workflow
- Logo & Images: upload/replace the DAGC logo, founder portrait, all four homepage hero slides, homepage feature image, all four homepage gallery images, and the three pillar images. Images are uploaded to the DAGC Cloudinary folder and stored as named Firestore media overrides.
- Site Information: update the public address, phone, email, WhatsApp number and social profile details. Address, phone, email and WhatsApp links update on pages where those fields are marked for shared settings. These values are stored in `siteSettings/public`.
- Gallery: add an image by URL or upload it directly to the DAGC Cloudinary gallery folder.
- Announcements: publish short notices; choose a destination from existing pages, published articles or active registration forms. A custom external URL is also supported.
- Programmes: publish programme details and registration closing date. The homepage countdown selects the nearest future closing date.
- Registration Form Builder: create a form with one field per line using `Label | type | required`. Supported types: text, email, tel, number, date, textarea. Publish and activate the form for it to appear on `register.html`.
- News & Blog: write in the visual editor or import PDF, TXT, HTML, Markdown and CSV. Imports are structured into editable drafts; CSV supports multiple articles. Add cover thumbnails and inline images, edit headings/paragraphs/emphasis, select one homepage featured article, and publish or unpublish. The homepage shows one featured story plus three recent articles. Visitors can like, share and comment without accounts. Comments appear immediately; admins can search/filter them by date and hide or restore them. A dedicated News & Blog manager controls the homepage registration countdown.
- Resources: add learning resources and publications using public file URLs.
- Gallery: add image URLs.
- Inquiries & Registrations: review submissions received from public forms.

## 8. News & Blog import notes
- Supported imports: PDF, TXT, HTML, Markdown and CSV. PDF text extraction uses PDF.js from a CDN, so an internet connection is needed when importing PDFs.
- HTML and Markdown preserve supported headings, paragraphs, bold, italic and lists. PDF font metadata may identify bold/italic where available. TXT/PDF formatting that is not represented in the source can only be inferred; always review imported drafts before publishing.
- Plain-text imports infer a title from the first non-empty line, detect likely headings, and create a homepage excerpt from the first two paragraphs. Topic/subtopic suggestions are heuristic and can be edited by an administrator.
- CSV header columns: `title`, `category`, `subcategory`, `excerpt`, `body` (or `content`), `image`. CSV rows are imported as drafts for review.
- Article cover and inline images are uploaded to Cloudinary under `dagc/article-covers` and `dagc/articles`.
- New Firestore collections: `postComments` and `postLikes`. Publish the updated `firestore.rules` before enabling public comments and likes.
- The browser-side comment throttle and hidden honeypot are basic anti-spam measures, not a substitute for server-side rate limiting or CAPTCHA. Monitor comments regularly.

## 9. Current feature boundaries
- The site is connected to Firebase Auth and Firestore but must be configured and tested in the target Firebase project before it is live.
- Donation details are displayed as bank-transfer information supplied by DAGC. No online payment gateway is configured.
- Programme forms are dynamically created by an administrator. Public contact form is a fixed contact form.
- Online classroom/LMS, automated email notifications, payment processing, advanced role permissions, and server-side Cloudinary asset deletion are not included in this first build.
- No care-home facility claim is made because DAGC's supplied information says it does not yet have its own home.
- Leadership biographies, programme dates, testimonials and verified photo permissions must be supplied before those materials are published.

## 10. Content and privacy checks before launch
1. Confirm the legal registration status and any registration number before publishing claims about registration.
2. Confirm the care services currently available, locations, staffing scope and safeguarding procedures.
3. Obtain consent before publishing identifiable photos, testimonials or beneficiary stories.
4. Confirm the UBA account details directly with DAGC before accepting donations.
5. Add a privacy notice and retention policy before collecting learner, care or beneficiary information.
6. Restrict access to the Firebase project and review administrator accounts regularly.
