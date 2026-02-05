package com.rentalcar.controller;

import com.rentalcar.model.Car;
import com.rentalcar.model.Car.Category;
import com.rentalcar.service.CarService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cars")
@Validated
public class CarController {

    private final CarService carService;

    public CarController(CarService carService) {
        this.carService = carService;
    }

    // ============================================
    // GET Endpoints
    // ============================================

    /** GET /api/cars - All cars */
    @GetMapping
    public ResponseEntity<List<Car>> getAllCars() {
        return ResponseEntity.ok(carService.getAllCars());
    }

    /** GET /api/cars/{id} - Car by ID */
    @GetMapping("/{id}")
    public ResponseEntity<Car> getCarById(@PathVariable Long id) {
        return ResponseEntity.ok(carService.getCarById(id));
    }

    /** GET /api/cars/available - Available cars only */
    @GetMapping("/available")
    public ResponseEntity<List<Car>> getAvailableCars() {
        return ResponseEntity.ok(carService.getAvailableCars());
    }

    /**
     * GET /api/cars/category/{category} - Cars by category
     * Case-insensitive: /category/suv works
     */
    @GetMapping("/category/{category}")
    public ResponseEntity<List<Car>> getCarsByCategory(@PathVariable String category) {
        try {
            Category cat = Category.valueOf(category.toUpperCase());
            return ResponseEntity.ok(carService.getCarsByCategory(cat));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().build();
        }
    }

    /** GET /api/cars/search?keyword=toyota */
    @GetMapping("/search")
    public ResponseEntity<List<Car>> searchCars(@RequestParam String keyword) {
        return ResponseEntity.ok(carService.searchCars(keyword));
    }

    /** GET /api/cars/filter?minPrice=30&maxPrice=100 */
    @GetMapping("/filter")
    public ResponseEntity<List<Car>> filterByPrice(
            @RequestParam(defaultValue = "0") double minPrice,
            @RequestParam(defaultValue = "999999") double maxPrice
    ) {
        return ResponseEntity.ok(carService.filterByPriceRange(minPrice, maxPrice));
    }

    /** GET /api/cars/stats - Dashboard statistics */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getStats() {
        long total = carService.getAllCars().size(); // keep compatible with your current service
        return ResponseEntity.ok(Map.of(
                "total", total,
                "available", carService.countByStatus(Car.Status.AVAILABLE),
                "rented", carService.countByStatus(Car.Status.RENTED),
                "maintenance", carService.countByStatus(Car.Status.MAINTENANCE)
        ));
    }

    // ============================================
    // POST / PUT / PATCH / DELETE Endpoints
    // ============================================

    /** POST /api/cars - Create a new car */
    @PostMapping
    public ResponseEntity<Car> createCar(@Valid @RequestBody Car car) {
        Car created = carService.createCar(car);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /** PUT /api/cars/{id} - Update car */
    @PutMapping("/{id}")
    public ResponseEntity<Car> updateCar(@PathVariable Long id, @Valid @RequestBody Car car) {
        return ResponseEntity.ok(carService.updateCar(id, car));
    }

    /**
     * PATCH /api/cars/{id}/status - Update car status (cleaner than PUT + requestParam)
     * Body example: { "status": "RENTED" }
     */
    @PatchMapping("/{id}/status")
    public ResponseEntity<Car> updateCarStatus(
            @PathVariable Long id,
            @Valid @RequestBody CarStatusRequest body
    ) {
        return ResponseEntity.ok(carService.updateCarStatus(id, body.status()));
    }

    /** DELETE /api/cars/{id} - Delete car */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCar(@PathVariable Long id) {
        carService.deleteCar(id);
        return ResponseEntity.noContent().build();
    }

    // --------- inline request DTO (kept in same file, per your request) ----------
    public record CarStatusRequest(@NotNull Car.Status status) {}
}
