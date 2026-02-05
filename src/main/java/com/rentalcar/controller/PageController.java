package com.rentalcar.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Serves the frontend HTML pages.
 * Static files in src/main/resources/static/ are auto-served by Spring Boot.
 * This controller maps routes to specific HTML pages.
 */
@Controller
public class PageController {

    @GetMapping("/")
    public String home() {
        return "redirect:/index.html";
    }

    @GetMapping("/cars")
    public String carsPage() {
        return "redirect:/cars.html";
    }

    @GetMapping("/rentals")
    public String rentalsPage() {
        return "redirect:/rentals.html";
    }

    @GetMapping("/dashboard")
    public String dashboardPage() {
        return "redirect:/dashboard.html";
    }
}
