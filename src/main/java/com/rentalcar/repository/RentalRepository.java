package com.rentalcar.repository;

import com.rentalcar.model.Rental;
import com.rentalcar.model.Rental.RentalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RentalRepository extends JpaRepository<Rental, Long> {

    /** Find all rentals for a specific car */
    List<Rental> findByCarId(Long carId);

    /** Find all rentals for a specific customer */
    List<Rental> findByCustomerId(Long customerId);

    /** Find rentals by status */
    List<Rental> findByStatus(RentalStatus status);

    /** Find active rental for a car */
    @Query("SELECT r FROM Rental r WHERE r.car.id = :carId AND r.status = 'ACTIVE'")
    List<Rental> findActiveRentalByCar(Long carId);

    /** Count active rentals */
    long countByStatus(RentalStatus status);

    /** Get all rentals ordered by created date desc */
    @Query("SELECT r FROM Rental r ORDER BY r.createdAt DESC")
    List<Rental> findAllOrderByDate();
}
