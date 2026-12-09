# DAGC News & Blog / Admin Usability Fix — Revision 8

## What changed

### Announcement ticker
- Fixed the save failure caused by reading `event.currentTarget` after an asynchronous upload/save operation.
- Removed the announcement image URL field. Administrators can upload an image directly from their device; it is stored in Cloudinary under `dagc/announcements`.
- Destination is a dropdown containing the current public website pages, published articles and active registration forms.
- A custom destination option remains available for a manually entered URL or relative path.
- Uploaded announcement images can display in the homepage ticker.

### Programmes
- Replaced the image URL field with direct image upload to `dagc/programmes`.
- Replaced typed registration form ID with a dropdown of active published forms.
- Added the same page/article/form destination dropdown and custom destination option.

### Registration form builder
- Replaced the one-question-per-line text area with a Google Forms-style question builder.
- Administrators can add and remove questions and select Short answer, Paragraph, Multiple choice, Checkboxes, Dropdown, Email, Phone number, Number, Date or Time.
- Choice questions allow options to be entered one per line.
- Public form rendering supports the new answer types, including multiple checkbox answers.

### News & Blog
- Clarified thumbnail upload as a direct device upload, with a preview.
- Published articles now require a thumbnail image.
- Existing document import and article editor workflow is retained.

## Firebase and deployment
- Existing Firebase project and collections are retained.
- No new Firestore collections or security-rule changes are required for these UI fixes.
- Existing published Firestore rules from Revision 7 remain applicable.

## Checks performed
- `node --check js/admin.js` passed.
- `node --check js/app.js` passed.
- Admin HTML ID uniqueness check passed.
- ZIP integrity check performed before delivery.

Cloudinary upload, Firebase writes, and full browser interaction still need to be tested in the user's local browser because this build environment is not connected to the user's live services.
