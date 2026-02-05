package com.rentalcar.service;

import com.rentalcar.model.Car;
import com.rentalcar.model.Car.Category;
import com.rentalcar.model.Car.Status;
import com.rentalcar.repository.CarRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
public class CarService {

    private final CarRepository carRepository;

    @Autowired
    public CarService(CarRepository carRepository) {
        this.carRepository = carRepository;
    }

    /** Get all cars */
    public List<Car> getAllCars() {
        return carRepository.findAll();
    }

    /** Get car by ID */
    public Car getCarById(Long id) {
        return carRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Car not found with ID: " + id));
    }

    /** Get only available cars */
    public List<Car> getAvailableCars() {
        return carRepository.findByStatus(Status.AVAILABLE);
    }

    /** Get cars filtered by category */
    public List<Car> getCarsByCategory(Category category) {
        return carRepository.findByCategory(category);
    }

    /** Get available cars filtered by category */
    public List<Car> getAvailableCarsByCategory(Category category) {
        return carRepository.findByStatusAndCategory(Status.AVAILABLE, category);
    }

    /** Search cars by keyword */
    public List<Car> searchCars(String keyword) {
        return carRepository.searchByKeyword(keyword);
    }

    /** Filter available cars by price range */
    public List<Car> filterByPriceRange(double minPrice, double maxPrice) {
        return carRepository.findAvailableInPriceRange(minPrice, maxPrice);
    }

    /** Create a new car */
    public Car createCar(Car car) {
        car.setStatus(Status.AVAILABLE);
        return carRepository.save(car);
    }

    /** Update an existing car */
    public Car updateCar(Long id, Car updatedCar) {
        Car existingCar = getCarById(id);
        existingCar.setMake(updatedCar.getMake());
        existingCar.setModel(updatedCar.getModel());
        existingCar.setYear(updatedCar.getYear());
        existingCar.setCategory(updatedCar.getCategory());
        existingCar.setPricePerDay(updatedCar.getPricePerDay());
        existingCar.setDescription(updatedCar.getDescription());
        existingCar.setImageUrl(updatedCar.getImageUrl());
        return carRepository.save(existingCar);
    }

    /** Update car status */
    public Car updateCarStatus(Long id, Status newStatus) {
        Car car = getCarById(id);
        car.setStatus(newStatus);
        return carRepository.save(car);
    }

    /** Delete a car */
    public void deleteCar(Long id) {
        if (!carRepository.existsById(id)) {
            throw new NoSuchElementException("Car not found with ID: " + id);
        }
        carRepository.deleteById(id);
    }

    /** Count cars by status */
    public long countByStatus(Status status) {
        return carRepository.findByStatus(status).size();
    }
}
