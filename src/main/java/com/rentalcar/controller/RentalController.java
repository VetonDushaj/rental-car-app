package com.rentalcar.controller;

import com.rentalcar.model.Rental;
import com.rentalcar.service.RentalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rentals")
public class RentalController {

    private final RentalService rentalService;

    @Autowired
    public RentalController(RentalService rentalService) {
        this.rentalService = rentalService;
    }

    /** GET /api/rentals - All rentals */
    @GetMapping
    public ResponseEntity<List<Rental>> getAllRentals() {
        return ResponseEntity.ok(rentalService.getAllRentals());
    }

    /** GET /api/rentals/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<Rental> getRentalById(@PathVariable Long id) {
        return ResponseEntity.ok(rentalService.getRentalById(id));
    }

    /** GET /api/rentals/customer/{customerId} */
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Rental>> getRentalsByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(rentalService.getRentalsByCustomer(customerId));
    }

    /** GET /api/rentals/car/{carId} */
    @GetMapping("/car/{carId}")
    public ResponseEntity<List<Rental>> getRentalsByCar(@PathVariable Long carId) {
        return ResponseEntity.ok(rentalService.getRentalsByCar(carId));
    }

    /** GET /api/rentals/stats */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getRentalStats() {
        return ResponseEntity.ok(Map.of(
                "activeRentals", rentalService.getActiveRentalsCount(),
                "totalRevenue", rentalService.getTotalRevenue()
        ));
    }

    /**
     * POST /api/rentals
     * Body: { "carId": 1, "customerId": 1, "startDate": "2026-02-05", "endDate": "2026-02-10" }
     */
    @PostMapping
    public ResponseEntity<Rental> createRental(@RequestBody Map<String, Object> body) {
        Long carId = Long.valueOf(body.get("carId").toString());
        Long customerId = Long.valueOf(body.get("customerId").toString());
        LocalDate startDate = LocalDate.parse(body.get("startDate").toString());
        LocalDate endDate = LocalDate.parse(body.get("endDate").toString());

        Rental rental = rentalService.createRental(carId, customerId, startDate, endDate);
        return new ResponseEntity<>(rental, HttpStatus.CREATED);
    }

    /** PUT /api/rentals/{id}/complete - Mark rental as completed (car returned) */
    @PutMapping("/{id}/complete")
    public ResponseEntity<Rental> completeRental(@PathVariable Long id) {
        return ResponseEntity.ok(rentalService.completeRental(id));
    }

    /** PUT /api/rentals/{id}/cancel - Cancel a rental */
    @PutMapping("/{id}/cancel")
    public ResponseEntity<Rental> cancelRental(@PathVariable Long id) {
        return ResponseEntity.ok(rentalService.cancelRental(id));
    }
}
