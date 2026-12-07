DEPLOY TO VERCEL (5 minutes)

1. Edit index.html, near the bottom:
     const PHONE_DISPLAY = "(405) 735-7400";   <- roofer's number (set to their OKC office line; swap for the RingCentral AI line)
     const LICENSE = "#XXXXXXXX";               <- Oklahoma CIB roofing reg #
   Also search for "(405) 735-7400" and "tel:+14055550100" in the HTML and replace them
   (the script fixes them on load, but the fallback text should match).

2. Optional: drop logo.png + photos/job1.jpg... into this folder
   (see comments in index.html for where they go).

3. Go to vercel.com > Add New > Project > drag this whole folder in.
   (Or: install Vercel CLI, run `vercel --prod` inside this folder.)

4. Form leads by email: Vercel > Project > Settings > Environment Variables:
     RESEND_API_KEY = (free at resend.com)
     LEAD_EMAIL     = you@yourdomain.com, roofer@theirdomain.com
   Redeploy after adding. Without these, leads only show in Vercel > Logs.

5. Domain: Vercel > Project > Settings > Domains. Point it at something like
   okchailhelp.com or the roofer's domain.

6. Ads: point every Meta/Google ad at the live URL. Add ?src=meta or ?src=google
   to the end of the link; the source shows up in each lead email.
