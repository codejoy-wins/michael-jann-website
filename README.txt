MICHAEL JANN WEBSITE

LOCAL PREVIEW
Open index.html with VS Code Live Server. You can preview the layout,
reel gallery, film player, and contact form locally. Test actual form
submissions on the deployed Netlify site.

DEPLOYMENT
Live site: https://michaeljann.netlify.app
GitHub repository: codejoy-wins/michael-jann-website
Branch: main
Build command: leave blank
Publish directory: .

CONTACT FORM
The on-site form uses Netlify Forms. It includes required fields, a
hidden spam-trap field, and a confirmation page at /thanks.html.

To deliver inquiries to Michael:

1. Open the michaeljann project in Netlify. Under Forms, enable
   form detection.
2. Deploy the site after enabling detection. Confirm that the Forms
   dashboard lists michael-jann-inquiry.
3. Go to Project configuration > Notifications > Emails and webhooks
   > Form submission notifications. Add an email notification for
   michael-jann-inquiry and set the recipient to michael@michaeljann.com.
4. Send a test from the live site. Confirm that the thank-you page
   appears, the submission shows up in Netlify, and the message
   reaches Michael's inbox.

EDITING
index.html         Page content, links, reel captions, and contact form
style.css          Base styles and responsive layout
notebook.css       Blue palette, book lettering layout, and quote styling
script.js          Reel viewer, film player, portrait tilt, and animations
thanks.html        Confirmation page after a successful form submission
assets/            Photos, book lettering, fonts, and favicon
_redirects         Netlify redirects for existing paths