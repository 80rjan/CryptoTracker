package com.cryptotracker.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MarketCoinDto {
    private String id;
    private String symbol;
    private String name;
    private String image;
    private BigDecimal currentPrice;
    private Long marketCap;
    private Integer marketCapRank;
    private Double priceChange24h;
    private Long volume24h;
    private BigDecimal high24h;
    private BigDecimal low24h;
    private Double circulatingSupply;
}
