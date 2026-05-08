package com.cryptotracker.controller;

import com.cryptotracker.dto.CoinSearchResultDto;
import com.cryptotracker.dto.MarketCoinDto;
import com.cryptotracker.service.CoinGeckoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/coins")
@RequiredArgsConstructor
public class CoinController {

    private final CoinGeckoService coinGeckoService;

    @GetMapping("/search")
    public ResponseEntity<List<CoinSearchResultDto>> search(@RequestParam String q) {
        if (q == null || q.trim().length() < 1) {
            return ResponseEntity.ok(List.of());
        }
        return ResponseEntity.ok(coinGeckoService.searchCoins(q.trim()));
    }

    @GetMapping("/markets")
    public ResponseEntity<List<MarketCoinDto>> getMarkets(
            @RequestParam(defaultValue = "1") int page) {
        return ResponseEntity.ok(coinGeckoService.getTopCoins(page));
    }
}
