-- ================================================================
-- Migration 005: Replace fake properties with real Jordan listings
-- using locally stored images
-- ================================================================

-- Clear existing fake data
DELETE FROM property_images;
DELETE FROM property_amenities;
DELETE FROM reviews;
DELETE FROM reservations;
DELETE FROM transactions;
DELETE FROM properties;

-- Reset sequence
ALTER SEQUENCE properties_id_seq RESTART WITH 1;

-- Insert real Jordan properties with local image paths
INSERT INTO properties (title, description, property_type, price_per_night, max_guests, bedrooms, bathrooms, area_sqm, location_city, status, owner_id, image_url, latitude, longitude, rent_type) VALUES

-- Amman properties
('شقة فاخرة في عبدون', 'شقة فاخرة بإطلالة بانورامية على عمان في منطقة عبدون الراقية. تتميز بتشطيبات عصرية وموقع مميز قريب من المطاعم والمقاهي.', 'Apartment', 450, 6, 3, 2, 180, 'Amman', 'Available', 1, '/uploads/property-1.jpg', 31.9539, 35.8866, 'monthly'),

('منزل مستقل في دابوق', 'منزل مستقل واسع مع حديقة خاصة في منطقة دابوق الهادئة. مثالي للعائلات مع 4 غرف نوم ومواقف سيارات.', 'House', 650, 8, 4, 3, 350, 'Amman', 'Available', 1, '/uploads/property-2.jpg', 31.9876, 35.8491, 'monthly'),

('ستوديو عصري في الدوار السابع', 'ستوديو مفروش بالكامل في موقع مركزي بالقرب من الدوار السابع. مثالي للطلاب والموظفين.', 'Studio', 200, 2, 1, 1, 55, 'Amman', 'Available', 1, '/uploads/property-3.jpg', 31.9565, 35.8611, 'monthly'),

('شقة عائلية في تلاع العلي', 'شقة واسعة ومريحة في منطقة تلاع العلي. قريبة من الجامعة الأردنية والخدمات.', 'Apartment', 35, 4, 2, 1, 120, 'Amman', 'Available', 1, '/uploads/property-4.jpg', 31.9723, 35.8567, 'daily'),

('فيلا فاخرة في دير غبار', 'فيلا فخمة مع مسبح خاص وحديقة واسعة في أرقى مناطق عمان. تصميم معماري فريد وخصوصية تامة.', 'Villa', 1200, 10, 5, 4, 500, 'Amman', 'Available', 1, '/uploads/property-5.jpg', 31.9632, 35.8734, 'daily'),

-- Aqaba properties
('شاليه على البحر في العقبة', 'شاليه رائع بإطلالة مباشرة على البحر الأحمر. مثالي للعطلات والاسترخاء مع شاطئ خاص.', 'Chalet', 120, 6, 2, 2, 100, 'Aqaba', 'Available', 1, '/uploads/property-6.jpg', 29.5268, 35.0078, 'daily'),

('شقة مطلة على البحر في تالا باي', 'شقة مفروشة بالكامل في منتجع تالا باي مع وصول مباشر للشاطئ والمسبح.', 'Apartment', 95, 4, 2, 1, 90, 'Aqaba', 'Available', 1, '/uploads/property-7.jpg', 29.4185, 34.9784, 'daily'),

-- Irbid properties
('شقة طلابية في إربد', 'شقة مفروشة قريبة من جامعة اليرموك. مناسبة للطلاب بسعر مناسب مع جميع الخدمات.', 'Apartment', 150, 3, 2, 1, 85, 'Irbid', 'Available', 1, '/uploads/property-8.jpg', 32.5568, 35.8469, 'monthly'),

('منزل تراثي في إربد القديمة', 'منزل حجري تراثي تم ترميمه بأسلوب عصري مع الحفاظ على الطابع الأصلي. تجربة فريدة.', 'House', 55, 4, 2, 1, 130, 'Irbid', 'Available', 1, '/uploads/property-9.jpg', 32.5510, 35.8498, 'daily'),

-- Dead Sea properties
('شاليه فاخر بالبحر الميت', 'شاليه فخم مع مسبح خاص بإطلالة على البحر الميت. يشمل جاكوزي وشرفة واسعة.', 'Chalet', 180, 8, 3, 2, 160, 'Dead Sea', 'Available', 1, '/uploads/property-10.jpg', 31.5065, 35.4732, 'daily'),

-- Madaba properties
('بيت ضيافة في مادبا', 'بيت ضيافة تقليدي في قلب مادبا القديمة. على بعد دقائق من خريطة الفسيفساء الشهيرة.', 'House', 40, 4, 2, 1, 100, 'Madaba', 'Available', 1, '/uploads/property-11.jpg', 31.7160, 35.7939, 'daily'),

-- Ajloun properties
('شاليه في غابات عجلون', 'شاليه خشبي محاط بأشجار الصنوبر في غابات عجلون. هدوء وطبيعة خلابة بعيداً عن صخب المدينة.', 'Chalet', 70, 6, 2, 1, 80, 'Ajloun', 'Available', 1, '/uploads/property-12.jpg', 32.3325, 35.7519, 'daily'),

-- Jerash properties
('شقة بإطلالة على جرش', 'شقة مفروشة بإطلالة على المدينة الأثرية. موقع مثالي لزيارة آثار جرش الرومانية.', 'Apartment', 30, 4, 2, 1, 95, 'Jerash', 'Available', 1, '/uploads/property-13.jpg', 32.2747, 35.8961, 'daily'),

-- Wadi Rum properties
('مخيم بدوي فاخر في وادي رم', 'تجربة تخييم فاخرة في قلب صحراء وادي رم. خيمة مجهزة بالكامل مع جولات سفاري ووجبات تقليدية.', 'Chalet', 85, 4, 1, 1, 40, 'Wadi Rum', 'Available', 1, '/uploads/property-14.jpg', 29.5321, 35.4097, 'daily'),

-- Petra properties
('فندق بوتيك قرب البتراء', 'إقامة مميزة على بعد 5 دقائق من مدخل البتراء. غرفة واسعة مع إفطار تقليدي مشمول.', 'Apartment', 60, 2, 1, 1, 45, 'Wadi Musa', 'Available', 1, '/uploads/property-15.jpg', 30.3285, 35.4444, 'daily'),

-- Salt properties
('بيت تراثي في السلط', 'بيت عثماني تاريخي في السلط القديمة. تم ترميمه بعناية مع الحفاظ على العمارة الأصيلة.', 'House', 45, 4, 2, 1, 120, 'Salt', 'Available', 1, '/uploads/property-16.jpg', 32.0392, 35.7272, 'daily'),

-- More Amman
('شقة في جبل اللويبدة', 'شقة فنية في أجمل أحياء عمان القديمة. محاطة بالمعارض والمقاهي الثقافية.', 'Apartment', 280, 3, 2, 1, 100, 'Amman', 'Available', 1, '/uploads/property-17.jpg', 31.9543, 35.9203, 'monthly'),

('كمباوند فاخر في عبدون', 'وحدة سكنية ضمن كمباوند مغلق في عبدون. أمان 24 ساعة ومسبح مشترك وحديقة.', 'Compound', 550, 6, 3, 2, 200, 'Amman', 'Available', 1, '/uploads/property-18.jpg', 31.9555, 35.8899, 'monthly'),

-- Zarqa
('شقة اقتصادية في الزرقاء', 'شقة نظيفة ومريحة بسعر مناسب في الزرقاء. قريبة من المواصلات والأسواق.', 'Apartment', 120, 4, 2, 1, 90, 'Zarqa', 'Available', 1, '/uploads/property-19.jpg', 32.0728, 36.0880, 'monthly'),

-- Karak
('بيت ريفي في الكرك', 'بيت ريفي هادئ بإطلالة على وادي الكرك. تجربة أصيلة للحياة الأردنية التقليدية.', 'House', 35, 4, 2, 1, 110, 'Karak', 'Available', 1, '/uploads/property-20.jpg', 31.1854, 35.7047, 'daily');

-- Link amenities to properties
INSERT INTO property_amenities (property_id, amenity_id)
SELECT p.id, a.id FROM properties p, amenities a
WHERE p.title = 'شقة فاخرة في عبدون' AND a.name IN ('Wifi', 'Kitchen', 'Air conditioning', 'TV', 'Elevator', 'Balcony');

INSERT INTO property_amenities (property_id, amenity_id)
SELECT p.id, a.id FROM properties p, amenities a
WHERE p.title = 'منزل مستقل في دابوق' AND a.name IN ('Wifi', 'Kitchen', 'Air conditioning', 'Free parking on premises', 'Garden', 'Washer');

INSERT INTO property_amenities (property_id, amenity_id)
SELECT p.id, a.id FROM properties p, amenities a
WHERE p.title = 'فيلا فاخرة في دير غبار' AND a.name IN ('Wifi', 'Kitchen', 'Air conditioning', 'Pool', 'Free parking on premises', 'Garden', 'Security cameras', 'Gym');

INSERT INTO property_amenities (property_id, amenity_id)
SELECT p.id, a.id FROM properties p, amenities a
WHERE p.title = 'شاليه على البحر في العقبة' AND a.name IN ('Wifi', 'Kitchen', 'Air conditioning', 'TV', 'Pool');

INSERT INTO property_amenities (property_id, amenity_id)
SELECT p.id, a.id FROM properties p, amenities a
WHERE p.title = 'شاليه فاخر بالبحر الميت' AND a.name IN ('Wifi', 'Kitchen', 'Air conditioning', 'Pool', 'TV', 'Balcony');

INSERT INTO property_amenities (property_id, amenity_id)
SELECT p.id, a.id FROM properties p, amenities a
WHERE p.title = 'مخيم بدوي فاخر في وادي رم' AND a.name IN ('Wifi');

-- Add property images (multiple images per property)
INSERT INTO property_images (property_id, image_url, is_primary, sort_order)
SELECT id, image_url, true, 0 FROM properties;
