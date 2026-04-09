"""Generate SESSION_REPORT.docx from the session data."""

from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn

doc = Document()

# -- Page margins
for section in doc.sections:
    section.top_margin = Cm(2)
    section.bottom_margin = Cm(2)
    section.left_margin = Cm(2.5)
    section.right_margin = Cm(2.5)

# -- Styles
style = doc.styles['Normal']
style.font.name = 'Calibri'
style.font.size = Pt(10.5)
style.paragraph_format.space_after = Pt(4)

for level in range(1, 4):
    h = doc.styles[f'Heading {level}']
    h.font.name = 'Calibri'
    h.font.color.rgb = RGBColor(0x1b, 0x1c, 0x1c)

doc.styles['Heading 1'].font.size = Pt(20)
doc.styles['Heading 2'].font.size = Pt(14)
doc.styles['Heading 3'].font.size = Pt(12)


def add_table(headers, rows):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = 'Light Grid Accent 1'
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = h
        for p in cell.paragraphs:
            p.runs[0].bold = True
            p.runs[0].font.size = Pt(9)
    for ri, row in enumerate(rows):
        for ci, val in enumerate(row):
            cell = table.rows[ri + 1].cells[ci]
            cell.text = str(val)
            for p in cell.paragraphs:
                for r in p.runs:
                    r.font.size = Pt(9)
    doc.add_paragraph()


def bullet(text, bold_prefix=None):
    p = doc.add_paragraph(style='List Bullet')
    if bold_prefix:
        run = p.add_run(bold_prefix)
        run.bold = True
        run.font.size = Pt(10)
        run2 = p.add_run(f" — {text}")
        run2.font.size = Pt(10)
    else:
        run = p.add_run(text)
        run.font.size = Pt(10)


# ============================================================
# COVER
# ============================================================
doc.add_paragraph()
doc.add_paragraph()
title = doc.add_paragraph()
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = title.add_run('Rentify v3')
run.font.size = Pt(36)
run.bold = True
run.font.color.rgb = RGBColor(0xba, 0x00, 0x36)

subtitle = doc.add_paragraph()
subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = subtitle.add_run('Development Session Report')
run.font.size = Pt(18)
run.font.color.rgb = RGBColor(0x5c, 0x5c, 0x5c)

doc.add_paragraph()
meta = doc.add_paragraph()
meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
meta.add_run('Date: ').bold = True
meta.add_run('April 9, 2026\n')
meta.add_run('Duration: ').bold = True
meta.add_run('Full-day session\n')
meta.add_run('Components: ').bold = True
meta.add_run('Website, Dashboard, Server, API, Database')

doc.add_page_break()

# ============================================================
# 1. PROJECT OVERVIEW
# ============================================================
doc.add_heading('1. Project Overview', level=1)
doc.add_paragraph(
    'Rentify v3 is a full-stack rental property platform for Jordan. '
    'The project consists of 4 main components working together.'
)
add_table(
    ['Component', 'Tech Stack', 'Port', 'Purpose'],
    [
        ['Website', 'Next.js 16, TypeScript, Tailwind', '3000', 'Public-facing rental site'],
        ['Dashboard', 'React (Vite), Tailwind', '5173', 'Admin management panel'],
        ['Server', 'Express.js, PostgreSQL', '5000', 'REST API backend'],
        ['API', 'Python FastAPI, PostGIS', '8000', 'Secondary API (geo features)'],
        ['Database', 'PostgreSQL 15 + PostGIS', '5432', 'Docker container'],
    ]
)

# ============================================================
# 2. AUDIT & FIXES
# ============================================================
doc.add_heading('2. Full-Stack Audit & Bug Fixes', level=1)
doc.add_paragraph(
    'Ran 5 parallel audit agents across all components. '
    '135 total issues found, 37 fixes applied.'
)

doc.add_heading('Critical Security Fixes', level=2)
for fix in [
    'Replaced weak API secret key (As_2001&2003 to 64-char random hex)',
    'Removed hardcoded JWT fallback (RentifySecretKey2026!) from server',
    'Added JWT_SECRET environment variable to server/.env',
    'Removed authentication bypass in website login (accepted ANY credentials)',
    'Fixed website login API URL (was hitting wrong port/framework)',
    'Changed register endpoint from hardcoding admin role to user role',
    'Added auth middleware to upload routes (were unprotected)',
    'Added auth middleware to property routes (were unprotected)',
    'Created project .gitignore (none existed)',
]:
    bullet(fix)

doc.add_heading('High Priority Bug Fixes', level=2)
for fix in [
    'Fixed database password mismatch across docker-compose files',
    'Fixed database port mismatch (5433 vs 5432)',
    'Fixed login HTTP status code (400 to 401)',
    'Added password minimum length (8 chars) on registration',
    'Added input validation to register/login/createProperty',
    'Fixed DashboardOverview crash when API unavailable',
    'Fixed FinancialManagement crash when API unavailable',
    'Added PATCH /listings/{id} endpoint for updating listings',
    'Added PATCH /bookings/{id}/cancel for cancelling bookings',
    'Changed booking initial status from confirmed to pending',
]:
    bullet(fix)

doc.add_heading('Infrastructure Fixes', level=2)
for fix in [
    'Created .dockerignore files for server, dashboard, website',
    'Dashboard Dockerfile: multi-stage production build',
    'Website Dockerfile: added next build step',
    'All Dockerfiles: Node 24 (non-LTS) changed to Node 22-alpine',
    'Fixed docker-compose DB credentials and port consistency',
    'Recreated broken Python venv',
]:
    bullet(fix)

# ============================================================
# 3. DARK MODE
# ============================================================
doc.add_heading('3. Dark Mode System', level=1)
doc.add_paragraph(
    'A complete dark mode system with gold accent theme was implemented. '
    'Dark mode state is persisted to the database and synced across sessions.'
)

doc.add_heading('Implementation', level=2)
bullet('darkMode boolean added to Zustand store, persisted to database')
bullet('dark class toggle on <html> element via GlobalEffects component')
bullet('Animated sun/moon toggle button with stars animation in navbar')

doc.add_heading('Gold Accent Theme (Dark Mode Only)', level=2)
doc.add_paragraph(
    'All pink/red accents (#ba0036, #FF385C) automatically swap to gold (#fbbf24, #d97706) '
    'in dark mode via ~50 comprehensive CSS override rules covering Tailwind classes, '
    'inline styles, hover/focus states, shadows, gradients, and SVG fills.'
)
bullet('Logo: animated gold gradient with twinkling star particles')
bullet('PropertyCard: gold stars, hearts, rating pills')
bullet('Navbar: dark glassmorphic background')
bullet('Footer: near-black gradient with gold accents')
bullet('Mobile nav: dark background with gold active state')
bullet('All cards, inputs, borders, shadows, dropdowns adapted')
bullet('Smooth 0.4s transitions on all color changes')

# ============================================================
# 4. DATABASE
# ============================================================
doc.add_heading('4. Database Setup & Seeding', level=1)
doc.add_paragraph(
    'Created rentify_db database in PostgreSQL with full schema and seed data.'
)

doc.add_heading('Tables Created', level=2)
for t in [
    'users, properties, system_settings (base schema)',
    'reservations, transactions (migration 001)',
    'messages (migration 002)',
    'property_images, reviews, amenities, hosts, notifications (migration 004)',
    'favorites (new - user_id, property_id)',
    'message_reports (new - reporter_id, message_id, reason, status)',
]:
    bullet(t)

doc.add_heading('Seed Data', level=2)
bullet('5 users with bcrypt-hashed passwords')
bullet('20 properties across 12 Jordanian cities with Unsplash images')
bullet('Property images, amenities, reviews')
bullet('Test messages between users')

# ============================================================
# 5. HOMEPAGE
# ============================================================
doc.add_heading('5. Homepage & Property Listings', level=1)
doc.add_paragraph(
    'Fixed race condition where CitySections read STATIC_PROPERTIES at module load time '
    'before the API fetch completed. Refactored to pass properties as props. '
    'Homepage now shows 20 real properties loaded from PostgreSQL.'
)

# ============================================================
# 6. ADD LISTING
# ============================================================
doc.add_heading('6. Add Listing Wizard — New Steps', level=1)
doc.add_paragraph('Added 2 new steps to the listing creation wizard (now 8 steps total).')

doc.add_heading('Step 6: Amenities', level=2)
doc.add_paragraph(
    '20 selectable amenities with Material Symbols icons in a grid layout: '
    'Wi-Fi, AC, Kitchen, Parking, Pool, TV, Washer, Dryer, Heating, Elevator, '
    'Gym, Security, Balcony, Garden, BBQ, Pets, Smoking, Workspace, Iron, First Aid.'
)

doc.add_heading('Step 7: Schedule', level=2)
bullet('"Available from" and "Available until" date pickers')
bullet('Instant booking toggle with animated switch')
bullet('Live preview showing formatted date range')

# ============================================================
# 7. STATE MIGRATION
# ============================================================
doc.add_heading('7. Server-Side State Migration', level=1)
doc.add_paragraph(
    'Migrated all user state from browser localStorage to the PostgreSQL database. '
    'Only the JWT token remains in localStorage (required for page refresh auth).'
)

add_table(
    ['Data', 'Before', 'After'],
    [
        ['Token', 'localStorage', 'localStorage (only this)'],
        ['User profile', 'localStorage', 'DB users table via /api/auth/me'],
        ['Avatar', 'localStorage (base64)', 'Server disk + DB users.avatar_url'],
        ['Language', 'localStorage', 'DB users.lang column'],
        ['Dark mode', 'localStorage', 'DB users.dark_mode column'],
        ['Favorites', 'localStorage', 'DB favorites table'],
        ['Phone, Bio', 'localStorage', 'DB users columns'],
    ]
)

# ============================================================
# 8. NOTIFICATIONS
# ============================================================
doc.add_heading('8. Notifications System', level=1)

doc.add_heading('Automatic Notification Creation', level=2)
add_table(
    ['Event', 'Recipient', 'Type'],
    [
        ['New message sent', 'Receiver', 'message'],
        ['Booking confirmed/cancelled/completed', 'Guest', 'booking'],
        ['Someone favorites listing', 'Property owner', 'favorite'],
        ['Admin warns user', 'Offender', 'system'],
    ]
)

doc.add_heading('Navbar Notification Bell', level=2)
bullet('Unread count badge (up to 99, then 99+)')
bullet('Dropdown panel with scrollable notification list')
bullet('Colored icons by type, relative timestamps, unread dots')
bullet('Mark all read button')
bullet('Polls every 30 seconds')

doc.add_heading('Dedicated Notifications Page (/notifications)', level=2)
bullet('Full-page view loading up to 200 notifications')
bullet('Filter tabs: All, Unread, Messages, Reviews, Bookings, System, Favorites')
bullet('Click to navigate to relevant page')

# ============================================================
# 9. MESSAGING
# ============================================================
doc.add_heading('9. Real-Time Messaging System', level=1)
doc.add_paragraph(
    'Completely replaced hardcoded mock conversations with real database-backed messaging.'
)

doc.add_heading('Features', level=2)
bullet('Conversation sidebar with search, unread badges, active indicator')
bullet('Message thread with date separators, time gaps, gradient bubbles')
bullet('Read receipts (single check = sent, double check = read)')
bullet('10-second polling for new messages')
bullet('Mobile responsive: sidebar/thread toggle')
bullet('Report button on received messages (hover to reveal)')

doc.add_heading('Report Modal', level=2)
bullet('5 report reasons: Spam, Harassment, Scam/Fraud, Inappropriate, Other')
bullet('Optional details textarea')
bullet('Saved to message_reports table in PostgreSQL')

# ============================================================
# 10. ADMIN REPORTS
# ============================================================
doc.add_heading('10. Admin Dashboard — Reports Page', level=1)
doc.add_paragraph('New page at /reports in the admin dashboard for managing reported messages.')

doc.add_heading('Moderation Actions', level=2)
bullet('Delete Message — permanently removes from database', bold_prefix='Delete')
bullet('Send warning notification to offender about guidelines', bold_prefix='Warn User')
bullet('Ban sender account, prevents login', bold_prefix='Ban User')
bullet('Mark as false alarm, no action needed', bold_prefix='Dismiss')
bullet('Handled, no further action', bold_prefix='Mark Reviewed')
bullet('Re-flag for review', bold_prefix='Reopen')

# ============================================================
# 11. USER MANAGEMENT
# ============================================================
doc.add_heading('11. Admin Dashboard — User Management', level=1)
doc.add_paragraph('New page at /users in the admin dashboard.')

doc.add_heading('API Endpoints', level=2)
add_table(
    ['Method', 'Endpoint', 'Description'],
    [
        ['GET', '/api/users', 'List users with search, pagination, filters, stats'],
        ['PATCH', '/api/users/:id/ban', 'Ban user with reason'],
        ['PATCH', '/api/users/:id/unban', 'Unban user'],
        ['PATCH', '/api/users/:id/verify', 'Verify user account'],
        ['PATCH', '/api/users/:id/role', 'Change user role'],
        ['DELETE', '/api/users/:id', 'Delete user account'],
    ]
)

doc.add_heading('Dashboard Features', level=2)
bullet('4 stat cards: Total Users, Active, Banned, Verified')
bullet('Search by name or email with debounce')
bullet('Filter by role (All/Admin/Owner/User) and status (All/Active/Banned/Verified)')
bullet('Expandable user cards with properties/reservations count')
bullet('Actions: Verify, Ban/Unban, Change Role, Delete')
bullet('Self-protection: cannot ban/delete/change-role yourself')

# ============================================================
# 12. PROFILE & AVATAR
# ============================================================
doc.add_heading('12. User Profile & Avatar System', level=1)
bullet('Avatar uploaded to Express server via POST /api/upload')
bullet('URL saved to users.avatar_url via PATCH /api/settings/profile')
bullet('Displays in navbar circle and dropdown menu')
bullet('Persists across logout/login (loaded from database)')
bullet('Phone and Bio: read-only on /myown, editable on /account-settings')

# ============================================================
# 13. NAVBAR
# ============================================================
doc.add_heading('13. Navbar Redesign', level=1)
doc.add_paragraph('Complete redesign of the top navigation bar:')
bullet('"Rentify your home" link with house icon and hover animation')
bullet('Dark mode toggle (animated sun/moon pill)')
bullet('Notifications bell with unread count badge and dropdown')
bullet('Language switcher (EN/AR) with dropdown')
bullet('Profile menu (hamburger + avatar) with full dropdown')
bullet('All elements dark mode aware and accessible')

# ============================================================
# 14. TEST ACCOUNTS
# ============================================================
doc.add_heading('14. Test Accounts', level=1)
add_table(
    ['Email', 'Password', 'Role'],
    [
        ['admin@rentify.com', 'Test1234', 'Admin'],
        ['osaidyastsduihsnks@jaksbd.com', 'Test1234', 'User'],
        ['ahmad@rentify.com', 'Test1234', 'Owner'],
    ]
)

# ============================================================
# 15. RUNNING
# ============================================================
doc.add_heading('15. Running the Project', level=1)

doc.add_heading('Prerequisites', level=2)
bullet('Docker Desktop (for PostgreSQL)')
bullet('Node.js 22+')
bullet('Python 3.13+ (for FastAPI, optional)')

doc.add_heading('Start Commands', level=2)
steps = [
    ('Start Docker', 'Open Docker Desktop'),
    ('Start Express API', 'cd server && node server.js'),
    ('Start Website', 'cd website && npx next dev --port 3000'),
    ('Start Dashboard', 'cd dashboard && npx vite --port 5173'),
]
for i, (label, cmd) in enumerate(steps, 1):
    p = doc.add_paragraph()
    run = p.add_run(f'{i}. {label}: ')
    run.bold = True
    run.font.size = Pt(10)
    run2 = p.add_run(cmd)
    run2.font.name = 'Consolas'
    run2.font.size = Pt(9.5)

doc.add_heading('URLs', level=2)
add_table(
    ['Service', 'URL'],
    [
        ['Website', 'http://localhost:3000'],
        ['Dashboard', 'http://localhost:5173'],
        ['API', 'http://localhost:5000'],
        ['Database', 'PostgreSQL localhost:5432'],
    ]
)

# ============================================================
# SAVE
# ============================================================
output = 'D:/rentify.v3/docs/SESSION_REPORT.docx'
doc.save(output)
print(f'Saved to {output}')
