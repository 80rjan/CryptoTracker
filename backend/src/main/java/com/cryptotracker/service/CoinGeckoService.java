package com.cryptotracker.service;

import com.cryptotracker.dto.CoinSearchResultDto;
import com.cryptotracker.dto.MarketCoinDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CoinGeckoService {

    private final RestTemplate restTemplate;

    @Value("${coingecko.base-url}")
    private String baseUrl;

    @Cacheable(value = "coinPrices", key = "#coinIds.stream().sorted().collect(T(java.util.stream.Collectors).joining(','))")
    public Map<String, CoinPrice> getPrices(Collection<String> coinIds) {
        if (coinIds == null || coinIds.isEmpty()) return Collections.emptyMap();

        String ids = coinIds.stream().sorted().collect(Collectors.joining(","));
        String url = baseUrl + "/simple/price?ids={ids}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true";

        try {
            @SuppressWarnings("unchecked")
            Map<String, Map<String, Object>> response = restTemplate.getForObject(url, Map.class, ids);
            if (response == null) return Collections.emptyMap();

            Map<String, CoinPrice> result = new HashMap<>();
            response.forEach((coinId, priceData) -> {
                CoinPrice cp = new CoinPrice();
                Object usdVal = priceData.get("usd");
                Object changeVal = priceData.get("usd_24h_change");
                Object mcapVal = priceData.get("usd_market_cap");

                if (usdVal != null) cp.setUsd(new BigDecimal(usdVal.toString()));
                if (changeVal != null) cp.setUsd24hChange(Double.parseDouble(changeVal.toString()));
                if (mcapVal != null) cp.setMarketCap(Double.parseDouble(mcapVal.toString()));
                result.put(coinId, cp);
            });
            return result;
        } catch (Exception e) {
            log.warn("CoinGecko price fetch failed: {}", e.getMessage());
            return Collections.emptyMap();
        }
    }

    @Cacheable(value = "coinSearch", key = "#query.toLowerCase()")
    public List<CoinSearchResultDto> searchCoins(String query) {
        String url = baseUrl + "/search?query={query}";
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.getForObject(url, Map.class, query);
            if (response == null) return Collections.emptyList();

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> coins = (List<Map<String, Object>>) response.get("coins");
            if (coins == null) return Collections.emptyList();

            // Fetch prices for top search results
            List<String> topIds = coins.stream()
                    .limit(10)
                    .map(c -> (String) c.get("id"))
                    .filter(Objects::nonNull)
                    .collect(Collectors.toList());

            Map<String, CoinPrice> prices = getPrices(topIds);

            return coins.stream()
                    .limit(10)
                    .map(coin -> {
                        String id = (String) coin.get("id");
                        String symbol = (String) coin.get("symbol");
                        String name = (String) coin.get("name");
                        String image = (String) coin.get("large");
                        if (image == null) image = (String) coin.get("thumb");
                        Object rank = coin.get("market_cap_rank");

                        CoinPrice price = prices.get(id);
                        return CoinSearchResultDto.builder()
                                .id(id)
                                .symbol(symbol != null ? symbol.toUpperCase() : "")
                                .name(name)
                                .image(image)
                                .currentPrice(price != null ? price.getUsd() : null)
                                .marketCapRank(rank != null ? Integer.parseInt(rank.toString()) : null)
                                .build();
                    })
                    .collect(Collectors.toList());
        } catch (Exception e) {
            log.warn("CoinGecko search failed for '{}': {}", query, e.getMessage());
            return Collections.emptyList();
        }
    }

    @Cacheable(value = "topCoins")
    public List<MarketCoinDto> getTopCoins(int page) {
        String url = baseUrl + "/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page={page}&sparkline=false&price_change_percentage=24h";
        try {
            List<Map<String, Object>> response = restTemplate.exchange(
                    url, HttpMethod.GET, null,
                    new ParameterizedTypeReference<List<Map<String, Object>>>() {}, page
            ).getBody();

            if (response == null) return Collections.emptyList();

            return response.stream().map(c -> {
                Object price = c.get("current_price");
                Object mcap = c.get("market_cap");
                Object vol = c.get("total_volume");
                Object change = c.get("price_change_percentage_24h");
                Object high = c.get("high_24h");
                Object low = c.get("low_24h");
                Object supply = c.get("circulating_supply");
                Object rank = c.get("market_cap_rank");

                return MarketCoinDto.builder()
                        .id((String) c.get("id"))
                        .symbol(c.get("symbol") != null ? ((String) c.get("symbol")).toUpperCase() : "")
                        .name((String) c.get("name"))
                        .image((String) c.get("image"))
                        .currentPrice(price != null ? new BigDecimal(price.toString()) : BigDecimal.ZERO)
                        .marketCap(mcap != null ? Long.parseLong(mcap.toString().split("\\.")[0]) : 0L)
                        .marketCapRank(rank != null ? Integer.parseInt(rank.toString().split("\\.")[0]) : null)
                        .priceChange24h(change != null ? Double.parseDouble(change.toString()) : 0.0)
                        .volume24h(vol != null ? Long.parseLong(vol.toString().split("\\.")[0]) : 0L)
                        .high24h(high != null ? new BigDecimal(high.toString()) : BigDecimal.ZERO)
                        .low24h(low != null ? new BigDecimal(low.toString()) : BigDecimal.ZERO)
                        .circulatingSupply(supply != null ? Double.parseDouble(supply.toString()) : 0.0)
                        .build();
            }).collect(Collectors.toList());
        } catch (Exception e) {
            log.warn("CoinGecko markets fetch failed: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    public static class CoinPrice {
        private BigDecimal usd = BigDecimal.ZERO;
        private double usd24hChange = 0.0;
        private double marketCap = 0.0;

        public BigDecimal getUsd() { return usd; }
        public void setUsd(BigDecimal usd) { this.usd = usd; }
        public double getUsd24hChange() { return usd24hChange; }
        public void setUsd24hChange(double usd24hChange) { this.usd24hChange = usd24hChange; }
        public double getMarketCap() { return marketCap; }
        public void setMarketCap(double marketCap) { this.marketCap = marketCap; }
    }
}
