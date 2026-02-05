-- ========================================
-- Sample Data - Cars
-- ========================================
INSERT INTO car (id, make, model, year, category, price_per_day, status, description, image_url)
VALUES
(1, 'Toyota', 'Camry', 2023, 'SEDAN', 55.00, 'AVAILABLE', 'Comfortable sedan ideal for family trips.', 'toyota-camry.jpg'),
(2, 'Honda', 'Civic', 2023, 'SEDAN', 45.00, 'AVAILABLE', 'Fuel-efficient and reliable everyday car.', 'honda-civic.jpg'),
(3, 'BMW', 'X5', 2024, 'SUV', 95.00, 'AVAILABLE', 'Luxury SUV with premium interior.', 'bmw-x5.jpg'),
(4, 'Jeep', 'Wrangler', 2023, 'SUV', 75.00, 'AVAILABLE', 'Perfect for off-road adventures.', 'jeep-wrangler.jpg'),
(5, 'Tesla', 'Model 3', 2024, 'ELECTRIC', 80.00, 'AVAILABLE', 'Zero emissions, stunning performance.', 'tesla-model3.jpg'),
(6, 'Ford', 'Mustang', 2023, 'SPORTS', 110.00, 'AVAILABLE', 'Classic American muscle car experience.', 'ford-mustang.jpg'),
(7, 'Volkswagen', 'Golf', 2023, 'COMPACT', 38.00, 'AVAILABLE', 'Compact and easy to park anywhere.', 'vw-golf.jpg'),
(8, 'Mercedes-Benz', 'E-Class', 2024, 'LUXURY', 135.00, 'AVAILABLE', 'Ultimate luxury driving experience.', 'mercedes-eclass.jpg'),
(9, 'Hyundai', 'Tucson', 2023, 'SUV', 60.00, 'AVAILABLE', 'Modern SUV with great safety features.', 'hyundai-tucson.jpg'),
(10, 'Porsche', 'Cayenne', 2024, 'LUXURY', 180.00, 'AVAILABLE', 'Sports performance meets SUV utility.', 'porsche-cayenne.jpg');

-- ========================================
-- Sample Data - Customers
-- ========================================
INSERT INTO customer (id, first_name, last_name, email, phone, license_number)
VALUES
(1, 'John', 'Doe', 'john.doe@email.com', '+1-555-0101', 'LIC-12345'),
(2, 'Jane', 'Smith', 'jane.smith@email.com', '+1-555-0102', 'LIC-67890');
