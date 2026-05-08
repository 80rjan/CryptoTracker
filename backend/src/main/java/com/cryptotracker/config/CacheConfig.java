package com.cryptotracker.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.CacheManager;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.TimeUnit;

@Configuration
public class CacheConfig {

    @Value("${cache.prices.ttl:60}")
    private int pricesTtl;

    @Value("${cache.search.ttl:300}")
    private int searchTtl;

    @Value("${cache.markets.ttl:120}")
    private int marketsTtl;

    @Bean
    public CacheManager cacheManager() {
        CaffeineCacheManager manager = new CaffeineCacheManager();
        manager.registerCustomCache("coinPrices",
                Caffeine.newBuilder().expireAfterWrite(pricesTtl, TimeUnit.SECONDS).maximumSize(500).build());
        manager.registerCustomCache("coinSearch",
                Caffeine.newBuilder().expireAfterWrite(searchTtl, TimeUnit.SECONDS).maximumSize(200).build());
        manager.registerCustomCache("topCoins",
                Caffeine.newBuilder().expireAfterWrite(marketsTtl, TimeUnit.SECONDS).maximumSize(1).build());
        return manager;
    }
}
