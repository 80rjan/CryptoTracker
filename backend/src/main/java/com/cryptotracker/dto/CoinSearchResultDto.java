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
public class CoinSearchResultDto {
    private String id;
    private String symbol;
    private String name;
    private String image;
    private BigDecimal currentPrice;
    private Integer marketCapRank;
}
