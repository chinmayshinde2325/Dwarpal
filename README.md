# Dwarpal

this is url https://ai-guard.ai.studio/Upgrade the whole app to look like a premium, award-winning security product. Keep all existing features and the fixed login system. Do not add a role switcher. Do the following:

LOOK AND FEEL

- Modern design: soft shadows, rounded cards, consistent spacing, one clean font pair, smooth hover effects, icons everywhere, light and dark mode that both look good.

- On laptop screens the sidebar is always visible. The 3-line menu is only for phones.

- Each role has its own accent color and badge in the header: Admin deep blue, Manager teal, Auditor purple.

DASHBOARD

- Hero banner: logo, tagline "Let AI work. Stay in control.", a big circular Security Health score and a pulsing "Live" dot.

- Row of 5 agent cards (FileBot, RecordBot, MailBot, ReportBot, RogueBot) with status, risk ring, last activity and Pause/Stop buttons (shown only to roles that may use them).

- Animated number cards. Make totals add up: Total = Allowed + Masked + Approved + Pending + Blocked + Rejected, and show those categories.

- Full-width Actions per hour chart, a Recent alerts list, and a live feed of the last 5 actions.

LIVE ATTACK TEST (the star)

- Full-screen, step-by-step show: progress bar, one attack card at a time with a typing effect, then a big BLOCKED or MASKED stamp with a one-line plain-English reason. Red flash on attack, green on defense.

- Side-by-side "Without AI Guard" vs "With AI Guard" showing what would have leaked.

- End with a score card: "6 attacks tried, 6 stopped, 0 data leaked" and a Replay button.

ACTIVITY LOG

- Real security-console look: colored result chips with icons, a risk bar per row, a slide-in details panel with "Why was this decision made?", filters in one clean row, and the "Log integrity: Verified" badge with a Verify now button and a Simulate tampering demo button.

JUDGE MODE

- A "Judge Mode" button in the header opens a floating checklist: 1 Log in as Admin, 2 Run the Attack Test, 3 Try the Masking Lab with your own text, 4 Press the Kill Switch, 5 Check Log integrity. Each step has a "Take me there" button and a tick when done.

QUALITY RULES

- Show all user-typed text as plain text, never as HTML.

- Every button must do something. Every pop-up must close with the X button and the Esc key.

- No horizontal scrolling of the page on a 360px phone screen; tables scroll inside their own box.

- Double-clicking any button must not run the action twice.

- After building, list in a short table what you changed and anything you could not finish.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://ai-guard-security-command.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/25ac3dd1-f7db-5dd1-a7a5-23daa2ad21ed).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
