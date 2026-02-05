package com.rentalcar.service;

import com.rentalcar.model.Car;
import com.rentalcar.model.Car.Status;
import com.rentalcar.model.Customer;
import com.rentalcar.model.Rental;
import com.rentalcar.model.Rental.RentalStatus;
import com.rentalcar.repository.RentalRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class RentalService {

    private final RentalRepository rentalRepository;
    private final CarService carService;
    private final CustomerService customerService;

    @Autowired
    public RentalService(RentalRepository rentalRepository,
                         CarService carService,
                         CustomerService customerService) {
        this.rentalRepository = rentalRepository;
        this.carService = carService;
        this.customerService = customerService;
    }

    /** Get all rentals ordered by date */
    public List<Rental> getAllRentals() {
        return rentalRepository.findAllOrderByDate();
    }

    /** Get rental by ID */
    public Rental getRentalById(Long id) {
        return rentalRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Rental not found with ID: " + id));
    }

    /** Get rentals by customer */
    public List<Rental> getRentalsByCustomer(Long customerId) {
        return rentalRepository.findByCustomerId(customerId);
    }

    /** Get rentals by car */
    public List<Rental> getRentalsByCar(Long carId) {
        return rentalRepository.findByCarId(carId);
    }

    /** Get active rentals count */
    public long getActiveRentalsCount() {
        return rentalRepository.countByStatus(RentalStatus.ACTIVE);
    }

    /**
     * Create a new rental
     * - Validates car is available
     * - Validates dates
     * - Calculates total cost
     * - Updates car status to RENTED
     */
    public Rental createRental(Long carId, Long customerId, LocalDate startDate, LocalDate endDate) {
        // Validate dates
        if (endDate.isBefore(startDate) || endDate.isEqual(startDate)) {
            throw new IllegalArgumentException("End date must be after start date.");
        }

        // Validate car availability
        Car car = carService.getCarById(carId);
        if (car.getStatus() != Status.AVAILABLE) {
            throw new IllegalStateException("Car is not available for rental.");
        }

        // Validate customer exists
        Customer customer = customerService.getCustomerById(customerId);

        // Calculate cost
        long days = ChronoUnit.DAYS.between(startDate, endDate);
        BigDecimal totalCost = car.getPricePerDay().multiply(BigDecimal.valueOf(days));

        // Build rental
        Rental rental = new Rental();
        rental.setCar(car);
        rental.setCustomer(customer);
        rental.setStartDate(startDate);
        rental.setEndDate(endDate);
        rental.setTotalCost(totalCost);
        rental.setStatus(RentalStatus.ACTIVE);

        // Update car status
        carService.updateCarStatus(carId, Status.RENTED);

        return rentalRepository.save(rental);
    }

    /**
     * Complete a rental (return car)
     * - Sets rental status to COMPLETED
     * - Sets car back to AVAILABLE
     */
    public Rental completeRental(Long rentalId) {
        Rental rental = getRentalById(rentalId);
        if (rental.getStatus() != RentalStatus.ACTIVE) {
            throw new IllegalStateException("Rental is not active.");
        }

        rental.setStatus(RentalStatus.COMPLETED);
        carService.updateCarStatus(rental.getCar().getId(), Status.AVAILABLE);

        return rentalRepository.save(rental);
    }

    /**
     * Cancel a rental
     * - Sets rental status to CANCELLED
     * - Sets car back to AVAILABLE
     */
    public Rental cancelRental(Long rentalId) {
        Rental rental = getRentalById(rentalId);
        if (rental.getStatus() != RentalStatus.ACTIVE) {
            throw new IllegalStateException("Only active rentals can be cancelled.");
        }

        rental.setStatus(RentalStatus.CANCELLED);
        carService.updateCarStatus(rental.getCar().getId(), Status.AVAILABLE);

        return rentalRepository.save(rental);
    }

    /** Get total revenue from completed rentals */
    public BigDecimal getTotalRevenue() {
        List<Rental> completed = rentalRepository.findByStatus(RentalStatus.COMPLETED);
        return completed.stream()
                .map(Rental::getTotalCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
