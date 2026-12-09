# DAGC Public News, Blog & Directory Revision 9

## Public pages updated
- `news.html`: editorial News & Blog listing, featured story, search, topic filter, sorting and progressive loading.
- `post.html`: full article page with cover image, rich article body, author/date/read time, likes, share controls, anonymous comments, and related articles.
- `index.html`: keeps the homepage featured article and three recent articles; updates News & Blog labels and links.
- `programmes.html`: public programme cards now use uploaded programme images and selected registration-form destinations.
- `register.html`: existing public dynamic registration forms retained.
- `research.html`: new Research & Publications page, populated from published `resources` entries typed as `Research Publication` or `Report`.
- `resources.html`: now specifically Learning Resources, populated from `Learning Material` and `Guide` entries.
- Shared navigation/footer updated to expose Research & Publications, Learning Resources, News & Blog, Gallery, Get Involved, Donations and Contact.
- Mobile menu and dropdown JavaScript made compatible with every public page's menu button markup.
- Announcement ticker and homepage registration countdown continue using the existing Firestore data model.

## Admin workflow / data model
- Articles: `posts` collection. Existing admin editor and importer are unchanged.
- Comments: `postComments` collection. Public comments are immediate; admin can hide/restore/delete them.
- Likes: `postLikes` collection.
- Programmes: `programmes` collection; programme CTA links to the selected form when `formId` exists, otherwise to the selected destination.
- Research/publications and learning resources share the existing `resources` collection. In Admin → Resources, choose `Research Publication` or `Report` for the Research page, and `Learning Material` or `Guide` for the Learning Resources page.
- Announcements continue to be rendered in the shared ticker using their `link` destination.

## Firebase
- No new Firestore collections or rules are introduced in this revision.
- Existing Revision 8 rules cover public published posts, comments, likes, programmes, resources, forms, and announcements.
- Public reads require published records. Comment creation and likes use the existing `postComments` and `postLikes` rules.

## Validation performed
- JavaScript syntax checks (`node --check`) for `js/app.js` and `js/admin.js`.
- Static checks for required public page mount IDs and page destinations.
- ZIP integrity check.
- No live Firebase/Cloudinary writes or production deployment were performed. Browser interaction with the user's Firebase project still needs to be tested locally.
