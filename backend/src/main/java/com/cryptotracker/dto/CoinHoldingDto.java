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
public class CoinHoldingDto {

    private String coinId;
    private String coinSymbol;
    private String coinName;
    private String coinImage;

    private BigDecimal totalQuantity;
    private BigDecimal averageBuyPrice;
    private BigDecimal currentPrice;
    private BigDecimal currentValue;
    private BigDecimal costBasis;

    private BigDecimal pnl;
    private double pnlPercentage;

    private double priceChange24h;
    private double allocation;

    private int transactionCount;
}
