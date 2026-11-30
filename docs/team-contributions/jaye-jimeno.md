# Jaye Mohr C. Jimeno — Contribution Record

- **Assigned Role:** Penalties and Member View
- **Branch Used:** `feature/penalties-member-view`
- **Status:** Verified (Frontend Only)

## Evidence
- **Pull Request:** https://github.com/moradosvenus00-dot/IT428-FCSSC-Connect-Group1/pull/4

## Testing
- **Command:** `npm run dev` (inside `frontend` folder)
- **Result:** Pass
- **Date:** 30 November 2026
- **Notes:** 
  - Verified that the Penalties page loads with the table and filters.
  - Clicking the "Review" button opens the side panel with member penalty details.
  - Verified that the Member View page loads, and clicking a member card opens the profile panel with email, attendance, and penalties.
  - **IMPORTANT:** Verified through code inspection (`records.ts` and `workspace.ts`) that the application is currently using **hardcoded/mock data** via React `useState`. There is no backend API integration, no `fetch` or `axios` calls, and changes are not persisted upon page reload.