# Dunamis Academy and Gerontological Centre (DAGC) — Dynamic Website

A responsive, content-managed institutional website for DAGC, built from the supplied SPAC reference website's general information architecture and responsive approach. It is a separate DAGC implementation and does not reuse SPAC's Firebase project, credentials, database or content.

## Included
- 13 public-facing pages plus a reusable article detail template.
- Responsive white / blue / black visual system.
- Three image-led clickable pillars with triangular layout on the homepage.
- Admin-managed logo and key homepage/pillar images via the existing Cloudinary cloud and unsigned upload preset.
- Firestore-driven announcements ticker with an individual Visit link for each item.
- Admin-managed programmes and registration countdown.
- Administrator-created dynamic registration forms and submissions.
- News/blog, programmes, resources, gallery, contact enquiries and admin dashboard.
- Firestore security rules and setup instructions.

## Start here
Read `SETUP.md` before deployment. Do not deploy until Firebase Authentication, Firestore rules and the first administrator account have been configured.

Homepage revision: the main navigation includes Our Structure (dropdown) and Meet Our Founder. The five-image homepage visual introduction animates vertically with zoom transitions.


## Homepage visual update
- The four-frame vertical slide-and-zoom visual carousel now sits beside the homepage hero message at the top of the page.
- The former lower carousel area is now a four-image, two-column homepage gallery.
- The three structure droplets link separately to `ngo.html`, `care.html`, and `education.html`.
- Replace illustrative imagery with approved DAGC photographs through the media manager before presenting the images as actual programme documentation.


## Admin-managed media and site information
The admin dashboard now includes every existing named image slot: organisation logo, founder portrait, four hero slides, homepage feature image, four homepage gallery images, and the three pillar images. Uploads are stored in Cloudinary under the DAGC folder and mapped through Firestore `media` documents. The Site Information tab saves shared contact details in `siteSettings/public`; Firestore rules must include the matching public-read/admin-write rule from `firestore.rules`. The Gallery tab accepts either an image URL or a direct image upload.
