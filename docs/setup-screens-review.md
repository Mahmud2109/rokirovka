# Game and puzzle setup screens

Reviewed on 2026-10-30 after the focused-gameplay change in `fed61b2`.

Both setup pages now use a shared MUI mode picker with a full click target and a clear selected state. The old ButtonBase/CSS specificity conflict had stripped padding and rounding from the mode rows. The new component has explicit Material root selectors and responsive spacing. The palette uses the existing green and neutral surfaces.

## Playing

- Removed the large decorative knight block and centered empty heading area. The form starts with the selected opponent and useful settings.
- Six quick time controls supplement the full custom minute/increment choices. Choosing a preset closes custom settings; unsupported custom combinations do not highlight a different preset.
- Color choices are compact. Engine settings appear only for computer play; shared-device play omits color and time settings.
- The final time, side and engine level appear beside the start action. The form supports keyboard submission and guards against duplicate starts.
- A rated sign-in return URL preserves the chosen minutes and increment, including zero increment. Engine levels are described without presenting them as FIDE ratings.

## Puzzles

- Six visible entries include practice, Storm, Streak, daily, review and the race lobby. Short facts explain the selected mode's actual rules.
- Topic selection, counts and the start action are grouped together. Topic links select practice with that topic and scroll the controls below the sticky header.
- Six compact topic cards replace the long repeated description cards. The training-plan link remains available.
- Review checks existing mistakes through the existing dashboard API. An anonymous user or a learner with no mistakes gets an explanation and a working action to start ordinary practice. A learner with mistakes can start review directly.
- Loading is local to the start action. Start failures remain in their form and release the busy state so the same action can be retried.

## Verification

- 56 frontend tests passed in eight files; TypeScript and the production build passed. Four new cases check time restoration, zero increment, supported custom values and malformed URL values.
- The initial layout pass checked 124 page/width/theme combinations, including expanded custom time controls. Its only findings were the same 320 px header overflow across the routes. A smaller narrow-screen wordmark resolved that scrollbar-sensitive case.
- All 48 final layout checks passed for anonymous and QA-guest sessions across 320, 360, 375 and 1440 px in both themes. The initial pass also covered 768, 1024 and 1920 px. Primary control sizes, horizontal bounds, selection state and error states were inspected.
- Twenty-six completed browser checks covered quick/custom time controls, keyboard selection, preserving settings while changing opponents, rated sign-in return, empty/populated review, a double click starting only one run, themed Storm and its automatic continuation, a real computer game, a real friend invitation, a real shared-device move, topic navigation and retry after an intentionally interrupted request. Final reports contained no React or JavaScript errors.

Browser captures and reports remain in ignored `output/playwright/`. Test writes belonged to one named QA guest. A backup and ownership checks preceded cleanup, and existing user/content data was preserved.
