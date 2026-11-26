# Warrior Summit Coalition website

Website for **Warrior Summit Coalition (WSC)**, a bipartisan 501(c)(3) nonprofit (EIN 27-1276493) that connects service members, veterans and families with benefits and community. It's a static site served by GitHub Pages; the domain stays at Bluehost and email stays on Google Workspace.

Plain HTML, CSS and JavaScript: no build step, no WordPress, no plugins, no tracking.

## Site map

| File | Page |
|---|---|
| `index.html` | Home: VA health care first, impact stats, 12 pillars, Mission Path, quotes, get involved |
| `benefits.html` | **Benefits by category**: 12 pillars, each with key benefits (official links), start-here steps, top groups to join and "Connects to" links; search box; overlap map |
| `mission/index.html` | **Mission Path**: gamified step-by-step guide (6 phases, 27 missions, XP, ranks, badges, streak, printable certificate) |
| `faq.html` | 25 common questions with official sources and a search box |
| `about.html` | Mission, history timeline, values, leadership, transparency (EIN, 990s) |
| `impact.html` | Impact stats, Welcome Home Warrior Summit history, workforce program, partners |
| `get-involved.html` | Donate (secure donation link), other ways to give, volunteer, partner |
| `legal.html` | Not-a-government-agency notice, privacy, tax status, nondiscrimination, accessibility, photo credits |
| `assets/css/site.css` | Site styles. Brand colors are at the top (`--navy`, `--star`, ...) |
| `assets/css/mission.css` | Mission Path styles |
| `assets/js/mission-data.js` | **All Mission Path content.** Edit missions, steps, links and quizzes here |
| `assets/js/mission.js` | Mission Path engine (progress is saved only in the visitor's browser) |
| `assets/js/site.js` | Menu, scroll reveal, benefits and FAQ search |

## How to edit

1. Open the file on github.com, click the pencil icon, edit and **Commit changes**.
2. The live site updates in about a minute.

- **Change a benefit or group:** edit the pillar section in `benefits.html` (search for the pillar name, e.g. `id="housing"`).
- **Change a mission:** edit `assets/js/mission-data.js`. Keep the commas and quotes. `answer` is the 0-based position of the correct quiz option. Phase 1's `m-enroll` (VA health care) unlocks the other phases.
- **Header, crisis bar and footer** repeat in every page; edit each `.html` file.
- **Donate link** points to `https://secure.processdonation.org/warriorsummit/donation.aspx`. Change it in `get-involved.html` (and the home page) if the processor changes.

## Keep it accurate

- Review benefit facts on VA.gov at least twice a year (rates, deadlines, PACT Act phase-in dates).
- Crisis numbers: 988 then press 1 / text 838255; homeless line 877-424-3838. Test them after any edit to the crisis bar.
- WSC never charges for help with benefits, and only VA-accredited representatives prepare claims.
- **Tax status:** confirm WSC appears in the IRS Tax Exempt Organization Search (EIN 27-1276493) before promoting tax-deductible giving. If the exemption was automatically revoked for missed Form 990 filings, file for reinstatement and edit the tax wording in `get-involved.html`, `legal.html`, `about.html` and the footer.

## Going live on warriorsummitcoalition.org (Bluehost)

The domain currently serves a WordPress site through Bluehost. Email uses Google Workspace (`smtp.google.com`) and must keep working.

1. Back up WordPress (Tools → Export) and the Bluehost account; export newsletter subscribers.
2. In Bluehost: **Domains → warriorsummitcoalition.org → DNS**:
   - `@` **A records**: replace the current A record(s) with `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `www`: CNAME → `keyston7.github.io`
   - **Do not change MX or TXT records** (Google Workspace email and SPF).
   - If Bluehost's CDN / Cloudflare toggle is on for the domain, turn it off so GitHub can issue the certificate.
3. In GitHub: repo **Settings → Pages → Custom domain** = `warriorsummitcoalition.org` → Save, then tick **Enforce HTTPS** when offered.

DNS changes can take up to an hour.
