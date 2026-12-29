# Wisey fact sheet (researched 2026-11-03)

Rule: every line has a source. "UNVERIFIED" = could not confirm from a primary source.

## 1. Identity

**iOS main app:** "Wisey: Your Productive Self", id 6747447673
- Seller/artist: KOFLIMIN LIMITED (artistId 1621709984). Seller URL: https://wisey.app
- Bundle: com.koflimin.limited.wisey.superapp. Genre: Productivity. Age 4+. Free download, "Available with a subscription."
- Rating 4.08 (4.07631) from 878 ratings (US). Breakdown from the App Store page: 5★ 530, 4★ 140, 3★ 69, 2★ 23, 1★ 116.
- Version 1.6.2, updated 2026-07-01 ("Minor updates and bug fixes"). Released 2025-10-08. Minimum iOS 16.0. Size ~236 MB.
- Description features: Guided Daily Plan, Productivity Tracker, Focus Timer, App Blocker, Focus Soundscapes, Habit Tracker, Pro Tips. ADHD is not mentioned in the App Store description.
- The App Store listing shows no in-app purchase price list, and the description gives no prices.
- Source: https://itunes.apple.com/lookup?id=6747447673&country=us , https://apps.apple.com/us/app/wisey-your-productive-self/id6747447673
- Icon: https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/d8/a6/c0/d8a6c0a4-491d-c518-0ce0-2165b1caa46c/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg
- Screenshots (6, saved as wisey-1..6.jpg; the 1290x2796 request was served at 1242x2688, the largest size available): PurpleSource221/.../2.jpg ... 7.jpg (full URLs in the lookup JSON).

**Other KOFLIMIN "Wisey" iOS apps (same seller, seller URL wisey.app)**, all from https://itunes.apple.com/lookup?id=1621709984&entity=software&country=us
- Wisey: Habit Builder, id 6742659386, 3.44★ / 260, released 2025-05-05
- Wisey: Deep Focus, id 6739705407, 4.07★ / 136, released 2025-03-31
- Wisey: Simple Budget, id 6742741624, 3.03★ / 29, released 2025-06-03

**Google Play:** com.koflimin.limited.wisey.superapp, "Wisey: Your Productive Self", KOFLIMIN LIMITED, 3.9★, 1.46K reviews, 50K+ downloads, updated Jun 19 2026, IAP "$9.99 - $99.99 per item". https://play.google.com/store/apps/details?id=com.koflimin.limited.wisey.superapp&hl=en_US&gl=US . The developer page lists the same 4 apps (deepfocus, habitbuilder, simplebudget, superapp).

**Unrelated apps with similar names:** Wisey Fuel (Petro Plus LLC), "Wisey – Lezen met Plezier" (Wise Little Souls BV), myWisely (ADP), Wiser (book summaries), Wise (money transfer). Source: https://itunes.apple.com/search?term=wisey&entity=software&country=us

## 2. Funnel

- **wisey-adhd.com:** the live root returns HTTP 404 from CloudFront (checked 2026-11-03). Archived quiz data (Wayback, Jul 2025) at https://web.archive.org/web/20250706024538/https://wisey-adhd.com/_next/data/6DZsGLOIUKoB4EjgVyIBR/c/adhd-l.json?slug=adhd-l (funnel "adhd-l", daily plan slug "anti-adhd"):
  - Start screen: "Manage ADHD, Unlock Full Potential", "5-MINUTE ADHD TEST". Choosing a gender counts as accepting the Terms, Privacy Policy, Subscription Terms and Cookie Policy ("e.g. Meta Pixel").
  - It asks for age (18-35 / 36-45 / 46-55 / 56-64), a symptom checklist, and when symptoms started. About 20 agree/disagree statements tagged "Inattentive" or "Hyperactive" (for example "I often feel forced, like I'm driven by a motor", "I find it hard to wait for my turn..."). It also asks about doomscrolling, distractions, self-doubt and an upcoming event, and how many minutes a day you want to spend (5/10/15/20+).
  - Result screen: "Your test score", LOW / MODERATE / HIGH / VERY HIGH "level of ADHD", plus "Your type is ADHD" and an inattentive/hyperactive breakdown. Fine print: "Based on your responses to a self-assessment quiz, is not intended as a formal diagnosis or medical evaluation."
  - The plan graph carries this disclaimer: "for illustration only... Wisey does not treat mental disorders and is not a substitute for professional medical care."
  - Social-proof copy: "1.3 million people have chosen Wisey", "Join 1,303,898 Wisey Users", and three testimonials (Rachel Penning, Luke Waning, Anna Hunter). The quiz then asks for email and name, and ends with "your 4-week Personal Plan is ready!"
  - The config hides two screen IDs from Google-ad traffic (`utm_source=google`): "a_growing_number_of_psychologists_are_recommending_wisey" and "was_wisey_recommended_to_you_by_a_professional_psychologist". The Wayback CDX also lists a quiz step "your_plan_will_be_crafted_by_group_of_cognitive_psychologists" and "92_percent_of_users". UNVERIFIED: the wording of those screens. Only their IDs were seen. CDX: https://web.archive.org/cdx/search/cdx?url=wisey-adhd.com*
- Archived wisey-adhd.com home page (Apr 15 2026) says "Rated 4.8/5 by 1.3m+ users", "90% daily plan satisfaction rate", "5-minute tests Built on behavioral science". https://web.archive.org/web/20260415134547/https://wisey-adhd.com/
- **wisey.app (live):** "Your steady companion in the chaos". "Get access to 100+ video lessons and articles on beating procrastination, focus, motivation, and learning", "UP TO 20 MIN/DAY", a Daily Plan, and the Habit Builder, Deep Focus and Focus timer apps. It shows the badge "5,729 reviews on Trustpilot". https://wisey.app
- **Prices:** these come from the JSON embedded in the wisey.app page source (payment provider "solidgate"), not from a rendered checkout. Treat them as the configured plans, UNVERIFIED as what a given visitor sees.
  - trial_9.99_4_WEEKS_48.50: $9.99 for the first 28 days, then $48.50 every 28 days
  - trial_18.99_12_WEEKS_79.99: $18.99 for the first 84 days, then $79.99 every 84 days
  - trial_WEEKLY_MAIN_4.99 / 7.99: $4.99 or $7.99 for a 7-day trial, then $48.50 every 28 days
  - no_trial: $48.50 per 28 days, or $79.99 per 84 days
  - The page also has "Add free adhd planner" ("Science based planner designed specifically with the neurodivergent brain in mind") and productName "trial_adhd".
  - These match reviewer reports of "$9.99" becoming about $50 (App Store reviews below).

## 3. Features and claims

- App: daily plan of short video lessons and articles, tracker, focus timer, app blocker, soundscapes, habit tracker (App Store listing and wisey.app).
- AI: the Terms describe an "AI Productivity Coach" ("uses automated reasoning and large-language-model technology"). It "does not provide medical, mental-health, psychological, therapeutic... advice." https://wisey.app/l/terms-of-use
- No named clinician, researcher or study was found on any page fetched. The only expert claims are "built on behavioral science" and psychologist screen IDs whose wording is unverified (see section 2).
- Terms: "THE COMPANY DOES NOT OFFER OR PROVIDE ANY KIND OF MEDICAL ADVICE... NOT A SUBSTITUTE FOR PROFESSIONAL HEALTHCARE SERVICES."

## 4. Companies, billing, cancel, refund

- App Store and Play seller: KOFLIMIN LIMITED.
- The live wisey.app Terms (effective 05 Nov 2025) name "Koflimin Limited... incorporated under the laws of the Republic of Cyprus... 26 Stavrou Street, Strovolos 2034, Nicosia". Cyprus law governs. Disputes go to binding NAM arbitration (Florida law for the arbitration) with a class-action waiver, and you can opt out within 31 days. Phone +1 775 487 4110. https://wisey.app/l/terms-of-use
- The archived wisey-adhd.com Terms (Aug 2025) name "GROWTHMIND LABS LIMITED... incorporated under the laws of the United States of America... 9205 West Russell Road, Building 3, Suite 240, Las Vegas, Nevada 89148", with the same support@wisey.app address and the same phone number. https://web.archive.org/web/20250831104604/https://wisey-adhd.com/l/terms-of-use . No web search results were found for either company name.
- Terms clauses:
  - "Multiple Brands: We operate several brand names for the same underlying products and services"
  - "If the full subscription renewal charge is declined, we will make several attempts to process the renewal using progressively smaller amounts."
  - Add-ons ("premium content, consultations, or supplementary features") "may be one-time purchases or recurring charges."
  - "Deleting the app does not cancel your subscription."
- Subscription Terms (effective 5 Jan 2026), https://wisey.app/l/subscription-terms:
  - Cancel at least 24 h before the end of the trial or period.
  - Web purchases: cancel "via settings in your account or by contacting our support via support@wisey.app or app.support@wisey.app". A profile URL appears in the page source: platform.wisey.app/profile/subscription.
  - App Store purchases: cancel in Apple ID settings. Google Play purchases: cancel in Play settings.
  - Refunds: web purchases are "non-refundable", except where stated or required by law. Apple and Google handle store refunds. EU users get a 14-day right of withdrawal, which is lost if you consent to immediate performance.
- Refund Policy (last updated 18 July 2025), https://wisey.app/l/refund-policy, money-back guarantee:
  - Only for web purchases, and only "if the money-back option was presented to you during the checkout".
  - You must contact support@wisey.app "within 30 days after your initial purchase, but before the end of your subscription period".
  - You must have "adhered to the plan for at least 14 days in a row", with "screenshots of your plan history showing your personal progress, as well as comments on the recommendations".
  - "any additional charges for add-ons are non-refundable."
  - Excluded: "You thought that you did not have enough time to follow a plan; You assumed that a plan is not effective".
- An Apple Community thread from Jan 2024 says a Wisey subscription did not appear in Apple settings. The answer: "That subscription was made directly with Wisey and will have to be cancelled with them." https://discussions.apple.com/thread/255392633

## 5. Sentiment

**Trustpilot** https://www.trustpilot.com/review/wisey.app (via WebFetch 2026-11-03): 4.0 "Great", 5,747 reviews (1,653 in the last 12 months). 5★ 49%, 4★ 25%, 3★ 7%, 2★ 2%, 1★ 17%. Claimed Jan 2024, category Mental Health Service, location "United States". Replies to 99% of negative reviews.
- Quotes:
  - Paul Morgan, 1★, Oct 7 2026: "I cancelled my subscription but they kept billing me for months and renewed my yearly subscription without notification."
  - Karl Pentin, 1★, Aug 19 2026: "Cancelled 30-days before Renewal.. but the still billed me 18 days after the renewal was due."
  - texas_dubois, 4★, Jun 14 2026: "The app is great. Intuitive, interesting, helpful, and easy to use."
  - Chamaree s, 5★, Aug 10 2026: "I'm genuinely impressed with the support I received from the Wisey team."
- Themes:
  - Positive: support is fast and kind, and the app is easy to use.
  - Negative: unexpected renewals, billing after cancelling, partial or slow refunds, and an ebook/workbook add-on reviewers say they did not knowingly buy.
- wisey-adhd.com: https://uk.trustpilot.com/review/wisey-adhd.com rendered the same wisey.app profile (5,747 reviews). UNVERIFIED whether it is a separate or merged listing. A third-party page (neurolaunch.com) claims the wisey-adhd.com listing scores lower, which I could not confirm.

**App Store reviews:** the RSS feed returned empty on every page (also empty for the control app 867374917 on 2026-11-03, so the feed itself is down). Only the 10 reviews embedded on the App Store web page could be read:
- Dates 2026-01-31 to 2026-06-17. Stars: 1★ x6, 2★ x1, 3★ x2, 4★ x1. Overall store ratings lean positive (530 of 878 are 5★).
- Themes in these 10:
  - charges, refund or scam: 7
  - cancellation trouble: 5
  - price higher than expected ($9.99 or $10 becoming $48-140): 3
  - lessons helpful: 2
  - ADHD mentioned: 0
  - ad mismatch: 0
- Quotes:
  - [1★ rachgames, 2026-06-04] "I agreed to around a $10 one time fee for a 28-day plan... Now suddenly I'm slapped with a $50 fee"
  - [1★ LCLumas, 2026-03-05] "The first charge was sent to my bank with an unfamiliar name (not Wisey)"
  - [1★ RodStrata, 2026-01-31] "Two months later, I'm charged $99 for auto renewal."
  - [1★ xorbee16, 2026-04-06] "little more than an alarm clock and access to an AI at a premium price"
  - [2★ Benny Bunny, 2026-06-17] "I really like the lesson plan they give you and how personalized it is"
  - [3★ LMSpanMaxima, 2026-04-23] "The video clips stop. Goes right to a black screen"
  - [4★ CJStone23, 2026-02-05] "There were some billing issues but it was cleared up right away."
- Developer replies point to support@wisey.app or app.support@wisey.app. Source: https://apps.apple.com/us/app/wisey-your-productive-self/id6747447673?see-all=reviews
- Reddit: no Reddit threads found by web search. Sikayetvar has several Wisey Q&A complaint pages, e.g. https://www.sikayetvar.com/en/wisey-us/wisey-hidden-charges-after-999-subscription-payment-issue

## 6. Links to other quiz-funnel apps

No shared company found with Aligned (GM LAP LIMITED / Kodree, Inc.) or Chillio (COREMOVE LIMITED / Digitaloom / AppMomentum / Webpeak). Source: assets-vs/chillio notes. Chillio's COREMOVE is also a Nicosia, Cyprus company, but no shared address or name was found. The model is similar: a Cyprus app-store entity, a separate US web entity, a quiz funnel and web billing.

## 7. What ranks now (web search, 2026-11-03)

- "wisey app review": spam/keyword pages (freebsd12.rsyslog.com), appfollow, realreviews.io/reviews/wisey.app (4.2 from 75), Trustpilot.
- "wisey app cancel subscription": spam guides (cloud.motorsport.unibo.it, codestream.fullstackacademy.com, gridinsoft), Apple Community 255392633, Sikayetvar Q&As, Trustpilot.
- "is wisey a scam": mostly results about Wise (the money-transfer company). The au.trustpilot wisey.app page is the only Wisey result.
- No authoritative editorial review of Wisey ranks. That gap is the opening.
