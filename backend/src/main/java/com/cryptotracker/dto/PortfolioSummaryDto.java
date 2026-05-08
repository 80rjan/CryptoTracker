package com.cryptotracker.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PortfolioSummaryDto {

    private BigDecimal totalValue;
    private BigDecimal totalCost;
    private BigDecimal totalPnl;
    private double totalPnlPercentage;

    private BigDecimal dayChange;
    private double dayChangePercentage;

    private List<CoinHoldingDto> holdings;
    private List<PortfolioHistoryPointDto> history;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PortfolioHistoryPointDto {
        private String date;
        private BigDecimal costBasis;
        private BigDecimal currentValue;
    }
}
