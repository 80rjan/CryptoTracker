package com.cryptotracker.controller;

import com.cryptotracker.dto.PortfolioSummaryDto;
import com.cryptotracker.service.PortfolioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/portfolio")
@RequiredArgsConstructor
public class PortfolioController {

    private final PortfolioService portfolioService;

    @GetMapping("/summary")
    public ResponseEntity<PortfolioSummaryDto> getSummary() {
        return ResponseEntity.ok(portfolioService.getSummary());
    }
}
