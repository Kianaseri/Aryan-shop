USE aryan_shop;

INSERT INTO categories(name,slug) VALUES
('مانتو', 'manteau'),
('شلوار', 'pants'),
('شال و روسری', 'scarf');

INSERT INTO products (category_id, name, slug, description, price, stock, image) VALUES
  (1, 'مانتو کتان مشکی', 'black-cotton-manteau', 'مانتوی کتان راسته', 1250000, 10, 'manteau-1.jpg');

INSERT INTO products (category_id, name, slug, description, price, stock, image) VALUES
  (1, 'مانتو کتان بژ', 'beige-linen-manteau', 'مانتوی کتان بژ با دوخت راسته و آستین بلند', 1450000, 12, 'manteau-2.jpg'),
  (1, 'مانتو جلوباز مشکی بلند', 'long-black-open-manteau', 'مانتوی جلوباز بلند، مناسب استفاده روزمره و مهمانی', 1890000, 8, 'manteau-3.jpg'),
  (1, 'مانتو اسپرت سرمه‌ای', 'navy-sport-manteau', 'مانتوی اسپرت با پارچه‌ی نخی و جیب‌های کاربردی', 1320000, 15, 'manteau-4.jpg'),
  (1, 'مانتو مجلسی ساتن زمردی با یقه‌ی هفت و آستین چین‌دار', 'emerald-satin-party-manteau', 'مانتوی مجلسی ساتن با دوخت فاخر', 2750000, 5, 'manteau-5.jpg'),
  (2, 'شلوار کتان کمرکش', 'high-waist-linen-pants', 'شلوار کتان کمرکش با پارچه‌ی خنک و راحت', 980000, 20, 'pants-1.jpg'),
  (2, 'شلوار جین مام‌فیت آبی', 'blue-mom-fit-jeans', 'شلوار جین مام‌فیت با رنگ آبی روشن', 1150000, 18, 'pants-2.jpg'),
  (2, 'شلوار پارچه‌ای راسته مشکی', 'black-straight-pants', 'شلوار پارچه‌ای راسته برای استفاده اداری', 1050000, 0, 'pants-3.jpg'),
  (3, 'روسری نخی طرح‌دار', 'patterned-cotton-scarf', 'روسری نخی سبک با طرح ساده', 380000, 30, 'scarf-1.jpg'),
  (3, 'شال بافت زمستانی طوسی', 'gray-winter-knit-shawl', 'شال بافت گرم مخصوص فصل سرما', 520000, 14, 'scarf-2.jpg'),
  (3, 'روسری ابریشمی گل‌دار', 'floral-silk-scarf', 'روسری ابریشمی با طرح گل و رنگ‌های ملایم', 690000, 9, 'scarf-3.jpg');