package com.rentalcar.repository;

import com.rentalcar.model.Car;
import com.rentalcar.model.Car.Category;
import com.rentalcar.model.Car.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CarRepository extends JpaRepository<Car, Long> {

    /** Find all cars with a specific status */
    List<Car> findByStatus(Status status);

    /** Find all cars of a specific category */
    List<Car> findByCategory(Category category);

    /** Find cars by status AND category */
    List<Car> findByStatusAndCategory(Status status, Category category);

    /** Search cars by make or model (case-insensitive) */
    @Query("SELECT c FROM Car c WHERE LOWER(c.make) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(c.model) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Car> searchByKeyword(String keyword);

    /** Find available cars within a price range */
    @Query("SELECT c FROM Car c WHERE c.status = 'AVAILABLE' " +
           "AND c.pricePerDay BETWEEN :minPrice AND :maxPrice ORDER BY c.pricePerDay ASC")
    List<Car> findAvailableInPriceRange(double minPrice, double maxPrice);
}
