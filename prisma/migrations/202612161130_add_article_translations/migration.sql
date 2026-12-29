-- Additive multilingual article fields. Existing English content remains intact.
ALTER TABLE `Article`
  ADD COLUMN `titleHi` TEXT NULL,
  ADD COLUMN `titleTe` TEXT NULL,
  ADD COLUMN `contentHi` LONGTEXT NULL,
  ADD COLUMN `contentTe` LONGTEXT NULL,
  ADD COLUMN `excerptHi` TEXT NULL,
  ADD COLUMN `excerptTe` TEXT NULL;
