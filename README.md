# GPS Taran Payeen School Portal — starter project

**School:** GPS Taran Payeen, EMIS 13948, Dir Lower  
**Session:** 2026–27  
**Classes:** Nursery, KG, 1, 2, 3, 4, 5  
**Assessment:** Semester 1, Semester 2, separate Annual result  
**Marks:** Maximum marks are entered by the teacher for each subject/assessment; they are not locked to 50.  
**Intended roles:** Head Teacher, Teachers, Parents  
**Hosting choice:** Free static hosting  
**Offline:** PWA shell caching + local browser storage

## Run locally
1. Extract the ZIP.
2. Open a terminal in this folder.
3. Run `python -m http.server 8000`
4. Open `http://localhost:8000`.
5. For installation/offline service-worker features, use localhost or HTTPS (not a `file://` URL).

## Publish free
You can publish the folder with GitHub Pages or another static HTTPS host. Upload all files preserving their names and folder structure. HTTPS is required for service workers on public hosting.

## Important limitations — read before real student data
This is a **working offline-first prototype**, not a complete secure multi-user production system.
- Records are stored in browser `localStorage` on the current device/browser.
- The app does not yet synchronize between the Head Teacher, teachers and parents.
- The Parent Access page is a preview/list of codes, not secure parent authentication.
- There is no server-side user management, role enforcement, audit log, encrypted cloud database, or automatic cloud backup.
- Clearing browser data can delete records. Export JSON backups frequently.
- Do not enter sensitive student information or publish real student records until a secure backend and access policies have been implemented.

## Suggested production architecture
Use a free static host for the PWA and a backend such as Supabase for:
- authenticated staff accounts and parent accounts;
- database tables for students, classes, attendance, exams, subject maximum marks, marks and announcements;
- row-level security so parents can read only their own child's records;
- offline change queue and conflict-aware synchronization;
- audit history and backups.

Free-plan quotas and terms can change. Verify current provider limits before deployment. Never put a service-role secret in browser JavaScript.

## Included
- Dashboard
- Student register with class and gender
- Daily attendance by date/class
- Assessment terms and subject-wise marks with editable maximum marks
- Percentage and provisional grade calculation
- Basic result print view
- Staff register
- Parent access preview
- JSON backup/restore and CSV student export
- PWA manifest and service worker


## Updated school setup
- Dashboard header includes the supplied GPS Taran Payeen logo (`school-logo.png`).
- Academic year 2026–27 has exactly two examination terms: Spring Semester and Fall Semester. No Annual Examination is configured.
- Subjects include Drawing and Quran Studies.
- Existing browser settings are migrated to the two-semester structure when the updated app loads.
