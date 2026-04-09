# Rentify Admin Dashboard - Full Audit Report

**Generated:** 2026-04-07  
**Sprint:** 6-Hour Deep-Dive Engineering Sprint  
**Database:** `rentify_db` on PostgreSQL 18 (port 5433)

---

## 1. Executive Summary

| Metric | Value |
|--------|-------|
| Total Users | 105 |
| Admin Accounts | 1 |
| Owner Accounts | 100 |
| Academic Team Accounts | 5 |
| Total Properties | 100 |
| Password Hashing | bcryptjs (12 salt rounds) |
| Dummy Data Removed | All previous mock users & properties |

---

## 2. Authentication Fix

### Problem
The original `seed.sql` used a literal string `'hashed_pass_123'` as the `password_hash` value. Since `authController.js` uses `bcrypt.compare()` to verify passwords, login always failed because `'hashed_pass_123'` is not a valid bcrypt hash.

### Solution
Created `seedFullDatabase.js` which:
1. Cleans all existing data (users, properties, system_settings)
2. Resets all ID sequences
3. Hashes every password with `bcryptjs` using 12 salt rounds before insertion
4. Inserts the primary admin account with proper credentials

### Admin Login Credentials
| Field | Value |
|-------|-------|
| Name | Ammar nasser mohammad al-attar |
| Email | `120210622129@st.ahu.edu.jo` |
| Password | `20630915` |
| Role | admin |
| Login URL | http://localhost:5176/login |

---

## 3. Academic Team Accounts

| # | Name | Email | Password | Role | Department |
|---|------|-------|----------|------|------------|
| 1 | Osaid yasser yahia alshiekh yousef | 120220622075@st.ahu.edu.jo | Rentify2026! | tenant | Computer Science |
| 2 | Ammar nasser mohammad al-attar | 120210622129@st.ahu.edu.jo | 20630915 | admin | Computer Science |
| 3 | Yazan ibrahiem jaber al-najjar | 120220612162@st.ahu.edu.jo | Rentify2026! | tenant | Software Engineering |
| 4 | Ala'a mohammad mahmoud Yousef | 120220632007@st.ahu.edu.jo | Rentify2026! | tenant | Computer Information Systems |
| 5 | Maya monther abdalllah shama'a | 120220612193@st.ahu.edu.jo | Rentify2026! | tenant | Software Engineering |

---

## 4. Database Cleanup

### Actions Taken
- `DELETE FROM properties` -- Removed all 5 dummy properties (Ocean View Villa, Urban Loft Studio, Skyline Penthouse, Mountain Retreat Cabin, Desert Oasis Resort)
- `DELETE FROM users` -- Removed all 3 dummy users (System Admin, Sarah Smith, Michael Jordan)
- `DELETE FROM system_settings` -- Removed old settings row
- Reset all auto-increment sequences (`users_id_seq`, `properties_id_seq`, `system_settings_id_seq`) to start from 1

---

## 5. Generated User Database (100 Owner Accounts)

All passwords are bcrypt-hashed in the database. Plaintext listed here for testing only.

| # | Name | Email (Gmail) | Password | Role |
|---|------|---------------|----------|------|
| 1 | Ayman Al-Nouri | ayman.nouri593@gmail.com | Al-N57716! | owner |
| 2 | Hadi Hamdan | hadi.hamdan195@gmail.com | Hamd58560! | owner |
| 3 | Fares Halabi | fares.halabi262@gmail.com | Hala49025! | owner |
| 4 | Kareem Al-Nouri | kareem.nouri980@gmail.com | Al-N95729! | owner |
| 5 | Samir Touma | samir.touma446@gmail.com | Toum82008! | owner |
| 6 | Yousef Tannous | yousef.tannous844@gmail.com | Tann29166! | owner |
| 7 | Siham Al-Khatib | siham.khatib790@gmail.com | Al-K69495! | owner |
| 8 | Murad Nassar | murad.nassar478@gmail.com | Nass86371! | owner |
| 9 | Hatem Darwish | hatem.darwish262@gmail.com | Darw55578! | owner |
| 10 | Haneen Al-Omari | haneen.omari906@gmail.com | Al-O53702! | owner |
| 11 | Ziyad Zein | ziyad.zein819@gmail.com | Zein36073! | owner |
| 12 | Abeer Fakhouri | abeer.fakhouri673@gmail.com | Fakh38413! | owner |
| 13 | Jamal Sabbagh | jamal.sabbagh422@gmail.com | Sabb45431! | owner |
| 14 | Nabil Habib | nabil.habib297@gmail.com | Habi84558! | owner |
| 15 | Samer Al-Nouri | samer.nouri117@gmail.com | Al-N74825! | owner |
| 16 | Ali Al-Mansour | ali.mansour424@gmail.com | Al-M36005! | owner |
| 17 | Safwan Abboud | safwan.abboud730@gmail.com | Abbo41055! | owner |
| 18 | Wael Darwish | wael.darwish618@gmail.com | Darw74309! | owner |
| 19 | Lama Masri | lama.masri606@gmail.com | Masr73978! | owner |
| 20 | Lubna Ghazal | lubna.ghazal269@gmail.com | Ghaz93122! | owner |
| 21 | Dalal Rizk | dalal.rizk951@gmail.com | Rizk11041! | owner |
| 22 | Dina Khalil | dina.khalil227@gmail.com | Khal77484! | owner |
| 23 | Wafa Al-Salem | wafa.salem664@gmail.com | Al-S33778! | owner |
| 24 | Khaled Masri | khaled.masri720@gmail.com | Masr42722! | owner |
| 25 | Abdullah Barakat | abdullah.barakat146@gmail.com | Bara46081! | owner |
| 26 | Salma Moussa | salma.moussa644@gmail.com | Mous37492! | owner |
| 27 | Ali Darwish | ali.darwish308@gmail.com | Darw45473! | owner |
| 28 | Ali Saad | ali.saad360@gmail.com | Saad64290! | owner |
| 29 | Fares Al-Mansour | fares.mansour955@gmail.com | Al-M66152! | owner |
| 30 | Ghada Bakri | ghada.bakri879@gmail.com | Bakr14379! | owner |
| 31 | Tamer Sabbagh | tamer.sabbagh534@gmail.com | Sabb49829! | owner |
| 32 | Rashid Deeb | rashid.deeb829@gmail.com | Deeb95965! | owner |
| 33 | Marah Al-Hassan | marah.hassan861@gmail.com | Al-H15205! | owner |
| 34 | Ziyad Halabi | ziyad.halabi479@gmail.com | Hala32084! | owner |
| 35 | Yusuf Bishara | yusuf.bishara132@gmail.com | Bish48760! | owner |
| 36 | Reem Al-Mansour | reem.mansour314@gmail.com | Al-M31496! | owner |
| 37 | Hadi Halabi | hadi.halabi687@gmail.com | Hala51051! | owner |
| 38 | Salma Khoury | salma.khoury418@gmail.com | Khou10780! | owner |
| 39 | Issa Al-Mansour | issa.mansour670@gmail.com | Al-M46674! | owner |
| 40 | Samir Nassar | samir.nassar376@gmail.com | Nass59280! | owner |
| 41 | Asma Awad | asma.awad158@gmail.com | Awad35600! | owner |
| 42 | Wafa Ghazal | wafa.ghazal848@gmail.com | Ghaz54894! | owner |
| 43 | Kareem Saad | kareem.saad546@gmail.com | Saad60715! | owner |
| 44 | Louay Al-Rashid | louay.rashid706@gmail.com | Al-R16504! | owner |
| 45 | Ghassan Al-Hassan | ghassan.hassan536@gmail.com | Al-H87127! | owner |
| 46 | Rashid Nader | rashid.nader355@gmail.com | Nade10962! | owner |
| 47 | Munir Saleh | munir.saleh577@gmail.com | Sale23825! | owner |
| 48 | Lubna Nassar | lubna.nassar271@gmail.com | Nass88306! | owner |
| 49 | Dina Haddad | dina.haddad997@gmail.com | Hadd97957! | owner |
| 50 | Thuraya Barakat | thuraya.barakat733@gmail.com | Bara96722! | owner |
| 51 | Sara Zein | sara.zein522@gmail.com | Zein80644! | owner |
| 52 | Kareem Hammad | kareem.hammad993@gmail.com | Hamm93936! | owner |
| 53 | Haneen Al-Qasim | haneen.qasim393@gmail.com | Al-Q36974! | owner |
| 54 | Mariam Bazzi | mariam.bazzi686@gmail.com | Bazz10056! | owner |
| 55 | Sultan Nassar | sultan.nassar533@gmail.com | Nass37705! | owner |
| 56 | Rashid Habib | rashid.habib609@gmail.com | Habi64361! | owner |
| 57 | Fatima Amin | fatima.amin163@gmail.com | Amin33834! | owner |
| 58 | Hassan Al-Omari | hassan.omari920@gmail.com | Al-O21848! | owner |
| 59 | Safwan Kanaan | safwan.kanaan239@gmail.com | Kana38165! | owner |
| 60 | Safwan Khoury | safwan.khoury713@gmail.com | Khou27653! | owner |
| 61 | Dina Fakhouri | dina.fakhouri204@gmail.com | Fakh53993! | owner |
| 62 | Arwa Al-Rashid | arwa.rashid407@gmail.com | Al-R21779! | owner |
| 63 | Hana Bazzi | hana.bazzi235@gmail.com | Bazz47387! | owner |
| 64 | Rami Bishara | rami.bishara785@gmail.com | Bish88209! | owner |
| 65 | Suha Al-Mansour | suha.mansour220@gmail.com | Al-M39817! | owner |
| 66 | Nasr Al-Omari | nasr.omari545@gmail.com | Al-O99512! | owner |
| 67 | Ibrahim Tannous | ibrahim.tannous469@gmail.com | Tann16294! | owner |
| 68 | Badr Farah | badr.farah209@gmail.com | Fara91204! | owner |
| 69 | Ahmad Al-Hassan | ahmad.hassan159@gmail.com | Al-H85957! | owner |
| 70 | Rafiq Tannous | rafiq.tannous766@gmail.com | Tann99507! | owner |
| 71 | Bilal Saleh | bilal.saleh423@gmail.com | Sale46198! | owner |
| 72 | Reema Moussa | reema.moussa806@gmail.com | Mous32587! | owner |
| 73 | Thuraya Touma | thuraya.touma361@gmail.com | Toum33503! | owner |
| 74 | Qais Saad | qais.saad535@gmail.com | Saad13322! | owner |
| 75 | Louay Daoud | louay.daoud549@gmail.com | Daou72040! | owner |
| 76 | Thuraya Bakri | thuraya.bakri857@gmail.com | Bakr41439! | owner |
| 77 | Lina Halabi | lina.halabi782@gmail.com | Hala92803! | owner |
| 78 | Osama Kanaan | osama.kanaan493@gmail.com | Kana18577! | owner |
| 79 | Nawaf Zein | nawaf.zein108@gmail.com | Zein31310! | owner |
| 80 | Murad Sabbagh | murad.sabbagh254@gmail.com | Sabb30056! | owner |
| 81 | Faisal Saad | faisal.saad220@gmail.com | Saad10660! | owner |
| 82 | Nada Zein | nada.zein219@gmail.com | Zein79533! | owner |
| 83 | Fatima Al-Nouri | fatima.nouri850@gmail.com | Al-N32385! | owner |
| 84 | Sultan Ghazal | sultan.ghazal742@gmail.com | Ghaz35095! | owner |
| 85 | Huda Darwish | huda.darwish257@gmail.com | Darw10981! | owner |
| 86 | Dina Haddad | dina.haddad190@gmail.com | Hadd53741! | owner |
| 87 | Hassan Farah | hassan.farah437@gmail.com | Fara60605! | owner |
| 88 | Majid Fakhouri | majid.fakhouri669@gmail.com | Fakh35956! | owner |
| 89 | Sultan Habib | sultan.habib352@gmail.com | Habi24778! | owner |
| 90 | Nabil Hammad | nabil.hammad183@gmail.com | Hamm71276! | owner |
| 91 | Faisal Al-Sharif | faisal.sharif966@gmail.com | Al-S59036! | owner |
| 92 | Nawaf Hamdan | nawaf.hamdan915@gmail.com | Hamd87922! | owner |
| 93 | Hadi Obeid | hadi.obeid278@gmail.com | Obei33293! | owner |
| 94 | Noor Nassar | noor.nassar221@gmail.com | Nass83284! | owner |
| 95 | Faisal Rizk | faisal.rizk290@gmail.com | Rizk51775! | owner |
| 96 | Amira Haddad | amira.haddad904@gmail.com | Hadd49604! | owner |
| 97 | Ehab Rizk | ehab.rizk978@gmail.com | Rizk43067! | owner |
| 98 | Najwa Bishara | najwa.bishara312@gmail.com | Bish32870! | owner |
| 99 | Walid Al-Mansour | walid.mansour118@gmail.com | Al-M27306! | owner |
| 100 | Dana Touma | dana.touma511@gmail.com | Toum99413! | owner |

---

## 6. Generated Properties (100)

| # | Title | City | Price/Night | Type | Status |
|---|-------|------|-------------|------|--------|
| 1 | Premium Cottage in Historic Quarter | Amman, Jordan | $760.00 | Townhouse | Rented |
| 2 | Stunning Cottage near Metro | Dubai, UAE | $647.00 | Chalet | Available |
| 3 | Contemporary Chalet in Business District | Istanbul, Turkey | $657.00 | Chalet | Maintenance |
| 4 | Stylish Villa near Beach | Cairo, Egypt | $123.00 | Studio | Available |
| 5 | Spacious Townhouse in Business District | Riyadh, Saudi Arabia | $223.00 | Studio | Available |
| 6 | Grand Penthouse with Garden | Beirut, Lebanon | $120.00 | Penthouse | Available |
| 7 | Elegant Townhouse with Garden | Muscat, Oman | $420.00 | Villa | Available |
| 8 | Contemporary Chalet near Metro | Doha, Qatar | $807.00 | Villa | Available |
| 9 | Cozy Studio in Business District | Kuwait City, Kuwait | $355.00 | Townhouse | Available |
| 10 | Premium Cottage with Sea View | Manama, Bahrain | $830.00 | Penthouse | Available |
| 11 | Modern Cottage with Smart Home | Casablanca, Morocco | $314.00 | Loft | Available |
| 12 | Refined Penthouse with Rooftop Terrace | Tunis, Tunisia | $323.00 | Cottage | Maintenance |
| 13 | Premium Villa with Garden | Barcelona, Spain | $907.00 | Cottage | Available |
| 14 | Grand Cottage in Gated Community | Rome, Italy | $82.00 | Townhouse | Available |
| 15 | Inviting Studio with Rooftop Terrace | Paris, France | $248.00 | Chalet | Available |
| 16 | Beautiful Chalet with City Skyline | London, UK | $267.00 | Loft | Available |
| 17 | Grand Studio with Rooftop Terrace | Berlin, Germany | $225.00 | Apartment | Maintenance |
| 18 | Cozy Townhouse in Gated Community | Amsterdam, Netherlands | $464.00 | Chalet | Available |
| 19 | Premium Villa with Parking | Vienna, Austria | $965.00 | Townhouse | Available |
| 20 | Spacious Townhouse near Metro | Prague, Czech Republic | $125.00 | Villa | Maintenance |
| 21 | Stunning Penthouse with Smart Home | New York, USA | $199.00 | Penthouse | Available |
| 22 | Luxury Chalet with Balcony View | Los Angeles, USA | $294.00 | Apartment | Available |
| 23 | Charming Cottage with Smart Home | Miami, USA | $901.00 | Loft | Maintenance |
| 24 | Classic Studio with Rooftop Terrace | Chicago, USA | $431.00 | Studio | Rented |
| 25 | Refined Townhouse near Old Town | San Francisco, USA | $569.00 | Apartment | Available |
| 26 | Boutique Cottage with City Skyline | Toronto, Canada | $856.00 | Penthouse | Available |
| 27 | Sophisticated Villa with City Skyline | Vancouver, Canada | $568.00 | Cottage | Available |
| 28 | Elegant Apartment near Metro | Sydney, Australia | $248.00 | Penthouse | Available |
| 29 | Classic Townhouse with Sea View | Melbourne, Australia | $820.00 | Villa | Maintenance |
| 30 | Elegant Apartment with Private Pool | Auckland, New Zealand | $341.00 | Penthouse | Available |
| 31 | Beautiful Cottage in Historic Quarter | Tokyo, Japan | $589.00 | Townhouse | Available |
| 32 | Stunning Townhouse with City Skyline | Singapore | $378.00 | Studio | Available |
| 33 | Sophisticated Chalet with Parking | Bangkok, Thailand | $141.00 | Studio | Available |
| 34 | Grand Studio with Sea View | Kuala Lumpur, Malaysia | $483.00 | Townhouse | Rented |
| 35 | Luxury Loft with Balcony View | Bali, Indonesia | $844.00 | Loft | Maintenance |
| 36 | Luxury Townhouse near Beach | Lisbon, Portugal | $240.00 | Apartment | Available |
| 37 | Stylish Townhouse with City Skyline | Athens, Greece | $424.00 | Townhouse | Available |
| 38 | Stunning Studio with Mountain View | Zurich, Switzerland | $545.00 | Penthouse | Rented |
| 39 | Stunning Penthouse near Old Town | Stockholm, Sweden | $147.00 | Villa | Available |
| 40 | Exclusive Penthouse near Old Town | Copenhagen, Denmark | $670.00 | Townhouse | Rented |
| 41 | Cozy Penthouse with Balcony View | Amman, Jordan | $844.00 | Villa | Available |
| 42 | Grand Studio near Metro | Dubai, UAE | $731.00 | Penthouse | Available |
| 43 | Inviting Apartment with Mountain View | Istanbul, Turkey | $940.00 | Penthouse | Rented |
| 44 | Sophisticated Penthouse in Business District | Cairo, Egypt | $429.00 | Loft | Maintenance |
| 45 | Beautiful Villa with Private Pool | Riyadh, Saudi Arabia | $406.00 | Apartment | Maintenance |
| 46 | Modern Cottage with Garden | Beirut, Lebanon | $269.00 | Villa | Available |
| 47 | Inviting Apartment near Old Town | Muscat, Oman | $361.00 | Studio | Maintenance |
| 48 | Grand Loft near Old Town | Doha, Qatar | $741.00 | Townhouse | Available |
| 49 | Charming Chalet with Parking | Kuwait City, Kuwait | $333.00 | Studio | Available |
| 50 | Inviting Penthouse with Smart Home | Manama, Bahrain | $698.00 | Villa | Rented |
| 51 | Elegant Villa near Old Town | Casablanca, Morocco | $390.00 | Apartment | Maintenance |
| 52 | Upscale Cottage with Sea View | Tunis, Tunisia | $777.00 | Townhouse | Available |
| 53 | Exclusive Villa with Mountain View | Barcelona, Spain | $851.00 | Penthouse | Available |
| 54 | Classic Villa with Smart Home | Rome, Italy | $184.00 | Chalet | Maintenance |
| 55 | Sophisticated Townhouse with City Skyline | Paris, France | $98.00 | Apartment | Available |
| 56 | Contemporary Studio in Gated Community | London, UK | $871.00 | Studio | Rented |
| 57 | Modern Penthouse near Metro | Berlin, Germany | $989.00 | Townhouse | Available |
| 58 | Elegant Penthouse with Balcony View | Amsterdam, Netherlands | $681.00 | Villa | Available |
| 59 | Exclusive Townhouse near Old Town | Vienna, Austria | $366.00 | Chalet | Rented |
| 60 | Sophisticated Chalet near Old Town | Prague, Czech Republic | $204.00 | Townhouse | Maintenance |
| 61 | Upscale Apartment with Private Pool | New York, USA | $604.00 | Penthouse | Available |
| 62 | Classic Townhouse in Gated Community | Los Angeles, USA | $306.00 | Chalet | Maintenance |
| 63 | Cozy Townhouse with Balcony View | Miami, USA | $728.00 | Loft | Available |
| 64 | Grand Townhouse in Historic Quarter | Chicago, USA | $883.00 | Loft | Rented |
| 65 | Charming Cottage near Beach | San Francisco, USA | $427.00 | Villa | Available |
| 66 | Refined Penthouse in Gated Community | Toronto, Canada | $460.00 | Penthouse | Available |
| 67 | Grand Villa with Mountain View | Vancouver, Canada | $975.00 | Cottage | Available |
| 68 | Spacious Penthouse with Garden | Sydney, Australia | $711.00 | Studio | Available |
| 69 | Charming Villa with Sea View | Melbourne, Australia | $390.00 | Chalet | Available |
| 70 | Refined Loft with Sea View | Auckland, New Zealand | $944.00 | Penthouse | Available |
| 71 | Boutique Villa with Private Pool | Tokyo, Japan | $498.00 | Villa | Maintenance |
| 72 | Exclusive Townhouse in Historic Quarter | Singapore | $857.00 | Apartment | Available |
| 73 | Premium Cottage with Private Pool | Bangkok, Thailand | $290.00 | Penthouse | Available |
| 74 | Upscale Villa with Private Pool | Kuala Lumpur, Malaysia | $483.00 | Studio | Available |
| 75 | Cozy Townhouse with Parking | Bali, Indonesia | $906.00 | Chalet | Available |
| 76 | Premium Loft with Balcony View | Lisbon, Portugal | $737.00 | Penthouse | Available |
| 77 | Sophisticated Studio in Historic Quarter | Athens, Greece | $412.00 | Studio | Rented |
| 78 | Contemporary Studio with Mountain View | Zurich, Switzerland | $807.00 | Cottage | Available |
| 79 | Cozy Chalet with Sea View | Stockholm, Sweden | $132.00 | Chalet | Available |
| 80 | Inviting Townhouse with Balcony View | Copenhagen, Denmark | $145.00 | Cottage | Available |
| 81 | Serene Villa in Gated Community | Amman, Jordan | $499.00 | Townhouse | Rented |
| 82 | Luxury Studio with Smart Home | Dubai, UAE | $368.00 | Apartment | Maintenance |
| 83 | Inviting Villa in Gated Community | Istanbul, Turkey | $578.00 | Studio | Available |
| 84 | Beautiful Townhouse near Beach | Cairo, Egypt | $493.00 | Loft | Available |
| 85 | Charming Loft in Business District | Riyadh, Saudi Arabia | $488.00 | Loft | Available |
| 86 | Premium Loft with Parking | Beirut, Lebanon | $161.00 | Chalet | Available |
| 87 | Stylish Apartment with Mountain View | Muscat, Oman | $517.00 | Chalet | Available |
| 88 | Serene Apartment in Historic Quarter | Doha, Qatar | $775.00 | Studio | Available |
| 89 | Modern Penthouse with Private Pool | Kuwait City, Kuwait | $533.00 | Townhouse | Available |
| 90 | Modern Townhouse with Mountain View | Manama, Bahrain | $96.00 | Loft | Maintenance |
| 91 | Cozy Cottage with Mountain View | Casablanca, Morocco | $997.00 | Chalet | Available |
| 92 | Cozy Townhouse with Smart Home | Tunis, Tunisia | $899.00 | Loft | Available |
| 93 | Serene Villa near Old Town | Barcelona, Spain | $563.00 | Cottage | Available |
| 94 | Classic Studio with City Skyline | Rome, Italy | $566.00 | Penthouse | Available |
| 95 | Charming Chalet with City Skyline | Paris, France | $908.00 | Cottage | Available |
| 96 | Exclusive Apartment with Sea View | London, UK | $722.00 | Villa | Available |
| 97 | Stunning Townhouse near Old Town | Berlin, Germany | $805.00 | Townhouse | Available |
| 98 | Modern Townhouse with Smart Home | Amsterdam, Netherlands | $408.00 | Studio | Available |
| 99 | Luxury Cottage near Old Town | Vienna, Austria | $537.00 | Villa | Available |
| 100 | Upscale Penthouse with City Skyline | Prague, Czech Republic | $998.00 | Penthouse | Maintenance |

---

## 7. Architectural Changes

### Files Modified
| File | Change |
|------|--------|
| `rentify-backend/seedFullDatabase.js` | **NEW** - Comprehensive seed script replacing `seed.sql` and `seedAdmin.js` |
| `rentify-backend/audit_data.json` | **NEW** - Machine-readable audit data for verification |
| `rentify-backend/seed.sql` | **UNCHANGED** - Kept for reference, superseded by `seedFullDatabase.js` |
| `rentify-backend/seedAdmin.js` | **UNCHANGED** - Kept for reference, superseded by `seedFullDatabase.js` |

### System Settings
| Setting | Value |
|---------|-------|
| Platform Commission | 12.50% |
| Auto-Approve Bookings | ON |
| Maintenance Mode | OFF |

### Security Notes
- All 105 user passwords are hashed with bcryptjs (12 salt rounds)
- JWT tokens expire in 30 days
- JWT secret falls back to hardcoded `'RentifySecretKey2026!'` (recommend setting `JWT_SECRET` in `.env`)
- The `/api/auth/register` endpoint hardcodes `role: 'admin'` for all registrations -- restrict in production

---

## 8. Verification Queries

Run these against `rentify_db` to verify:

```sql
-- Total counts
SELECT 'users' AS table_name, COUNT(*) FROM users
UNION ALL
SELECT 'properties', COUNT(*) FROM properties
UNION ALL
SELECT 'system_settings', COUNT(*) FROM system_settings;

-- Admin check
SELECT id, name, email, role FROM users WHERE role = 'admin';

-- Property distribution by status
SELECT status, COUNT(*) FROM properties GROUP BY status ORDER BY COUNT(*) DESC;

-- Property distribution by city (top 10)
SELECT location_city, COUNT(*) FROM properties GROUP BY location_city ORDER BY COUNT(*) DESC LIMIT 10;
```

---

## 9. Empire Sprint - Full-Stack Integration (2026-04-07)

### Database Schema Expansion

#### New Table: `reservations`
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| property_id | INT FK | References properties(id) ON DELETE CASCADE |
| user_id | INT FK | References users(id) ON DELETE CASCADE |
| check_in | DATE | |
| check_out | DATE | |
| total_price | DECIMAL(10,2) | Calculated: price_per_night * nights |
| commission_fee | DECIMAL(10,2) | 12.5% of total_price |
| status | VARCHAR(20) | Pending, Confirmed, Completed, Cancelled |
| created_at | TIMESTAMP | |

#### New Table: `transactions`
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| reservation_id | INT FK | References reservations(id) |
| type | VARCHAR(30) | booking_payment, platform_commission, owner_payout |
| amount | DECIMAL(10,2) | |
| recipient_name | VARCHAR(255) | |
| status | VARCHAR(20) | success, processing, failed |
| payment_method | VARCHAR(50) | credit_card, bank_transfer, paypal, platform |
| created_at | TIMESTAMP | |

#### Seed Data
- **150 reservations** generated across 100 properties and 100 users
- **322 transactions** generated (booking payments, platform commissions, owner payouts)
- Reservation status distribution: Pending ~20%, Confirmed ~35%, Completed ~30%, Cancelled ~15%
- Date range: Oct 2025 - Apr 2026

### New Backend API Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/stats/overview` | GET | JWT | Aggregated dashboard stats (revenue, earnings, bookings, properties, pie chart, monthly chart, activity feed) |
| `/api/reservations` | GET | JWT | All reservations with user + property joins |
| `/api/reservations/:id` | PATCH | JWT | Update reservation status (Approve/Reject/Complete) |
| `/api/financials` | GET | JWT | Financial overview (gross volume, commissions, payouts, monthly chart, transaction history) |

### Frontend Pages Rewritten

| Page | Changes |
|------|---------|
| `DashboardOverview.jsx` | Replaced all mock data with `/api/stats/overview`. Real-time stats, live monthly revenue chart, property status pie chart, system activity feed from actual reservations + properties. Loading skeletons. Framer Motion animations. |
| `FinancialManagement.jsx` | Connected to `/api/financials`. Real gross volume / commission / payout cards. Recharts BarChart for revenue vs commission breakdown. Live transaction table with type/status filters. |
| `ReservationsManagement.jsx` | Connected to `/api/reservations`. Stats bar (Total/Pending/Confirmed/Completed). Approve/Reject/Complete action buttons with real-time PATCH updates. Pagination (10/page). Loading skeletons. Commission fee display per row. |
| `config/api.js` | Added `stats.overview`, `reservations`, `financials` route definitions. |

### Files Created/Modified

| File | Status |
|------|--------|
| `rentify-backend/migrations/001_reservations_transactions.sql` | NEW - Schema migration |
| `rentify-backend/seedReservations.js` | NEW - Seeds 150 reservations + 322 transactions |
| `rentify-backend/controllers/statsController.js` | NEW |
| `rentify-backend/controllers/reservationsController.js` | NEW |
| `rentify-backend/controllers/financialsController.js` | NEW |
| `rentify-backend/routes/statsRoutes.js` | NEW |
| `rentify-backend/routes/reservationsRoutes.js` | NEW |
| `rentify-backend/routes/financialsRoutes.js` | NEW |
| `rentify-backend/server.js` | MODIFIED - Registered 3 new route modules |
| `DAHC BOARD/rentify-admin/src/config/api.js` | MODIFIED - Added new endpoints |
| `DAHC BOARD/rentify-admin/src/pages/DashboardOverview.jsx` | REWRITTEN |
| `DAHC BOARD/rentify-admin/src/pages/FinancialManagement.jsx` | REWRITTEN |
| `DAHC BOARD/rentify-admin/src/pages/ReservationsManagement.jsx` | REWRITTEN |

### E2E Test Results

| Test | Result |
|------|--------|
| Admin login (120210622129@st.ahu.edu.jo / 20630915) | PASS |
| `/api/stats/overview` blocked without JWT | PASS |
| `/api/reservations` blocked without JWT | PASS |
| `/api/financials` blocked without JWT | PASS |
| Dashboard stats return real data (100 props, 150 reservations) | PASS |
| Reservations return with user/property joins | PASS |
| PATCH reservation status (Pending -> Confirmed) | PASS |
| Financials return gross/commission/payout breakdown | PASS |
| Frontend build (vite build) | PASS (0 errors) |

### Live Database Stats After Sprint

| Metric | Count |
|--------|-------|
| Total Users | 105 |
| Total Properties | 100 |
| Total Reservations | 150 |
| Total Transactions | 322 |
| Total Revenue | ~$392,787 |
| Platform Commission | ~$49,099 |
| Owner Payouts | ~$343,688 |

---

## 10. Social & Intelligence Sprint (2026-04-07)

### Administrative Account Synchronization

All 5 academic team members are now full admins:

| # | Name | Email | Password | Role |
|---|------|-------|----------|------|
| 1 | Osaid yasser yahia alshiekh yousef | 120220622075@st.ahu.edu.jo | 12345678 | admin |
| 2 | Ammar nasser mohammad al-attar | 120210622129@st.ahu.edu.jo | 20630915 | admin |
| 3 | Yazan ibrahiem jaber al-najjar | 120220612162@st.ahu.edu.jo | 12345678 | admin |
| 4 | Ala'a mohammad mahmoud Yousef | 120220632007@st.ahu.edu.jo | 12345678 | admin |
| 5 | Maya monther abdalllah shama'a | 120220612193@st.ahu.edu.jo | 12345678 | admin |

### Property Ownership Assignment

25 properties reassigned to academic team (5 each):
- Properties 1-5: Osaid (IDs cycling through team)
- Properties 6-10: Ammar
- Properties 11-15: Yazan
- Properties 16-20: Ala'a
- Properties 21-25: Maya

### New Database Table: `messages`

| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| sender_id | INT FK | References users(id) ON DELETE CASCADE |
| receiver_id | INT FK | References users(id) ON DELETE CASCADE |
| content | TEXT | NOT NULL |
| is_read | BOOLEAN | Default false |
| created_at | TIMESTAMP | |

**54 messages seeded** across 11 conversations:
- Guest property inquiries (owners asking about listings)
- Owner payout requests
- Admin-to-Admin coordination (Osaid-Ammar, Yazan-Ammar, Ala'a-Ammar, Maya-Ammar)
- Cross-admin discussions (Osaid-Yazan, Maya-Osaid, Ala'a-Yazan)

### New Backend API Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/messages` | GET | JWT | Get all conversations for logged-in user with unread counts |
| `/api/messages/:partnerId` | GET | JWT | Get full message thread, auto-marks received as read |
| `/api/messages` | POST | JWT | Send a new message (body: receiverId, content) |
| `/api/messages/read/:partnerId` | PATCH | JWT | Mark all messages from partner as read |
| `/api/search?q=term` | GET | JWT | Global search across properties (title, city, ID) and users (name, email, ID) |
| `/api/settings` | GET | JWT | Get system_settings (commission, auto-approve, maintenance) |
| `/api/settings` | PATCH | JWT | Update system_settings in DB |
| `/api/settings/profile` | PATCH | JWT | Update current user's name/email |
| `/api/settings/password` | PATCH | JWT | Change password (validates current, bcrypt-hashes new) |
| `/api/users/:id` | GET | JWT | User profile with managed properties + reservation history |

### Frontend Pages Created/Rewritten

| Page | Changes |
|------|---------|
| `Header.jsx` | REWRITTEN - Global search bar with live dropdown showing users (with role badges) and properties. Debounced 300ms. Clicking a user navigates to `/profile/:id`. Admin name/initials from AuthContext. |
| `UserProfile.jsx` | NEW - `/profile/:id` route. Gradient header card, quick stats (properties, reservations, revenue, user ID), managed properties grid, reservation history table. Loading skeleton. |
| `Messages.jsx` | REWRITTEN - Fetches real conversations from `/api/messages`. Thread view from `/api/messages/:partnerId`. Send messages via POST. Read status (checkmarks). Unread count badges. Role-colored avatars. |
| `Settings.jsx` | REWRITTEN - Account tab: edit name/email via PATCH `/api/settings/profile`. Platform tab: commission, auto-approve toggle, maintenance mode toggle -- all save to DB via PATCH `/api/settings`. Security tab: change password via PATCH `/api/settings/password` with validation. |
| `App.jsx` | MODIFIED - Added `/profile/:id` route. |
| `config/api.js` | MODIFIED - Added `messages`, `search` route definitions. |

### Files Created/Modified

| File | Status |
|------|--------|
| `rentify-backend/migrations/002_messages.sql` | NEW |
| `rentify-backend/seedSocialSprint.js` | NEW |
| `rentify-backend/controllers/messagesController.js` | NEW |
| `rentify-backend/controllers/searchController.js` | NEW |
| `rentify-backend/controllers/settingsController.js` | NEW |
| `rentify-backend/controllers/usersController.js` | NEW |
| `rentify-backend/routes/messagesRoutes.js` | NEW |
| `rentify-backend/routes/searchRoutes.js` | NEW |
| `rentify-backend/routes/settingsRoutes.js` | NEW |
| `rentify-backend/routes/usersRoutes.js` | NEW |
| `rentify-backend/server.js` | MODIFIED - 4 new route modules |
| `DAHC BOARD/rentify-admin/src/layout/Header.jsx` | REWRITTEN |
| `DAHC BOARD/rentify-admin/src/pages/UserProfile.jsx` | NEW |
| `DAHC BOARD/rentify-admin/src/pages/Messages.jsx` | REWRITTEN |
| `DAHC BOARD/rentify-admin/src/pages/Settings.jsx` | REWRITTEN |
| `DAHC BOARD/rentify-admin/src/App.jsx` | MODIFIED |
| `DAHC BOARD/rentify-admin/src/config/api.js` | MODIFIED |

### E2E Test Results

| Test | Result |
|------|--------|
| All 5 admin logins (Ammar, Osaid, Yazan, Ala'a, Maya) | PASS |
| GET /api/messages - conversations with unread counts | PASS |
| GET /api/messages/:id - thread retrieval | PASS |
| POST /api/messages - send message | PASS |
| GET /api/search?q=Osaid - user search | PASS |
| GET /api/search?q=Penthouse - property search (10 results) | PASS |
| GET /api/users/2 - profile with 5 properties, 10 reservations | PASS |
| GET /api/settings - commission 12.50% | PASS |
| PATCH /api/settings - toggle maintenance mode | PASS |
| Auth guard on all 4 new endpoints (401 without token) | PASS |
| Frontend build (vite build) | PASS (0 errors) |

### Live Database Stats After Sprint

| Metric | Count |
|--------|-------|
| Total Users | 105 |
| Admin Accounts | 5 |
| Total Properties | 100 |
| Team-Managed Properties | 25 |
| Total Reservations | 150 |
| Total Transactions | 322 |
| Total Messages | 55 |
| Conversations | 11 |

---

## 11. Professional Packaging Sprint (2026-04-07)

### Project Cleanup
- Moved `seed.sql`, `database.sql`, `seedAdmin.js`, `seedFullDatabase.js`, `seedReservations.js`, `seedSocialSprint.js`, `audit_data.json` to `rentify-backend/scripts/`
- Updated all relative paths (`dotenv`, `config/db`, `migrations/`) to work from `scripts/` subdirectory
- Verified all seed scripts run correctly from new location

### Global Toast Notification System
- Installed `react-hot-toast` in the frontend
- Added `<Toaster>` component globally in `App.jsx` with dark slate theme styling
- Integrated `toast.success()` / `toast.error()` in:
  - **Login.jsx** -- Success redirect + credential failure
  - **ReservationsManagement.jsx** -- Approve/Reject/Complete actions
  - **Messages.jsx** -- Message sent confirmation
  - **Settings.jsx** -- Profile save, platform settings save, password change, danger zone actions
- Removed old custom toast state/UI from Settings.jsx (replaced entirely by react-hot-toast)

### Master README.md
- Created `d:\rentify.v3\README.md` with:
  - Project overview and feature list
  - Tech stack table (React 19, Node.js/Express 5, PostgreSQL 18, Tailwind, Recharts, Framer Motion)
  - Quick Start guide (database setup, backend, frontend, seed commands)
  - Admin credentials table (all 5 team members)
  - Full API endpoint reference (15 endpoints)
  - Project structure tree
  - Database schema summary
  - Academic team credits

### Visual Polish -- Custom Scrollbar
- Replaced default scrollbar in `index.css` with thin blue Rentify-themed scrollbar
- Webkit: 5px width, `#93c5fd` thumb, `#3b82f6` on hover
- Firefox: `scrollbar-width: thin`, `scrollbar-color: #93c5fd transparent`
- Sidebar: 3px ultra-thin scrollbar with `#60a5fa` thumb
- Messages panel: 4px scrollbar for chat area

### Final Build Verification
- Frontend build: **PASS** (0 errors, 19.8s, 2678 modules)
- All backend endpoints operational
- All 5 admin accounts functional
- Toast notifications firing correctly across all pages

---

*End of Audit Report*
