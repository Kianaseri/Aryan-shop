/*لطفا شماره مدیر را عوض کنید*/
DELETE FROM users WHERE role <> 'admin';
UPDATE users SET phone = '09123456789' WHERE id = 1;
ALTER TABLE users
  MODIFY phone CHAR(11) NOT NULL,
  MODIFY email VARCHAR(190) NULL,
  ADD UNIQUE (phone);