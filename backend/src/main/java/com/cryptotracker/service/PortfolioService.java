package com.cryptotracker.service;

import com.cryptotracker.dto.CoinHoldingDto;
import com.cryptotracker.dto.PortfolioSummaryDto;
import com.cryptotracker.model.Transaction;
import com.cryptotracker.model.TransactionType;
import com.cryptotracker.model.User;
import com.cryptotracker.repository.TransactionRepository;
import com.cryptotracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class PortfolioService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final CoinGeckoService coinGeckoService;

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("MMM d");

    public PortfolioSummaryDto getSummary() {
        User user = currentUser();
        List<Transaction> transactions = transactionRepository.findByUserOrderByDateAsc(user);

        if (transactions.isEmpty()) {
            return PortfolioSummaryDto.builder()
                    .totalValue(BigDecimal.ZERO).totalCost(BigDecimal.ZERO)
                    .totalPnl(BigDecimal.ZERO).totalPnlPercentage(0.0)
                    .dayChange(BigDecimal.ZERO).dayChangePercentage(0.0)
                    .holdings(Collections.emptyList()).history(Collections.emptyList())
                    .build();
        }

        Map<String, List<Transaction>> byCoin = transactions.stream()
                .collect(Collectors.groupingBy(Transaction::getCoinId));

        Map<String, CoinGeckoService.CoinPrice> prices = coinGeckoService.getPrices(byCoin.keySet());

        BigDecimal totalValue = BigDecimal.ZERO;
        BigDecimal totalCost = BigDecimal.ZERO;
        BigDecimal totalDayChange = BigDecimal.ZERO;
        List<CoinHoldingDto> holdings = new ArrayList<>();

        for (Map.Entry<String, List<Transaction>> entry : byCoin.entrySet()) {
            String coinId = entry.getKey();
            List<Transaction> coinTxs = entry.getValue();

            BigDecimal totalBuyQty = BigDecimal.ZERO;
            BigDecimal totalSellQty = BigDecimal.ZERO;
            BigDecimal totalBuyCost = BigDecimal.ZERO;

            for (Transaction tx : coinTxs) {
                if (tx.getType() == TransactionType.BUY) {
                    totalBuyQty = totalBuyQty.add(tx.getQuantity());
                    totalBuyCost = totalBuyCost.add(tx.getQuantity().multiply(tx.getPricePerCoin()));
                } else {
                    totalSellQty = totalSellQty.add(tx.getQuantity());
                }
            }

            BigDecimal netQty = totalBuyQty.subtract(totalSellQty);
            if (netQty.compareTo(BigDecimal.ZERO) <= 0) continue;

            BigDecimal avgBuy = totalBuyQty.compareTo(BigDecimal.ZERO) > 0
                    ? totalBuyCost.divide(totalBuyQty, 8, RoundingMode.HALF_UP) : BigDecimal.ZERO;
            BigDecimal costBasis = avgBuy.multiply(netQty).setScale(2, RoundingMode.HALF_UP);

            CoinGeckoService.CoinPrice price = prices.get(coinId);
            BigDecimal currentPrice = price != null ? price.getUsd() : BigDecimal.ZERO;
            BigDecimal currentValue = netQty.multiply(currentPrice).setScale(2, RoundingMode.HALF_UP);
            BigDecimal pnl = currentValue.subtract(costBasis);
            double pnlPct = costBasis.compareTo(BigDecimal.ZERO) > 0
                    ? pnl.divide(costBasis, 6, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100)).doubleValue() : 0.0;

            double change24h = price != null ? price.getUsd24hChange() : 0.0;
            BigDecimal dayChangeForCoin = currentValue
                    .multiply(BigDecimal.valueOf(change24h / 100))
                    .setScale(2, RoundingMode.HALF_UP);

            Transaction sample = coinTxs.get(0);
            holdings.add(CoinHoldingDto.builder()
                    .coinId(coinId)
                    .coinSymbol(sample.getCoinSymbol())
                    .coinName(sample.getCoinName())
                    .coinImage(sample.getCoinImage())
                    .totalQuantity(netQty)
                    .averageBuyPrice(avgBuy.setScale(2, RoundingMode.HALF_UP))
                    .currentPrice(currentPrice)
                    .currentValue(currentValue)
                    .costBasis(costBasis)
                    .pnl(pnl)
                    .pnlPercentage(pnlPct)
                    .priceChange24h(change24h)
                    .transactionCount(coinTxs.size())
                    .build());

            totalValue = totalValue.add(currentValue);
            totalCost = totalCost.add(costBasis);
            totalDayChange = totalDayChange.add(dayChangeForCoin);
        }

        holdings.sort(Comparator.comparing(CoinHoldingDto::getCurrentValue).reversed());

        final BigDecimal tv = totalValue;
        if (tv.compareTo(BigDecimal.ZERO) > 0) {
            holdings.forEach(h -> h.setAllocation(
                    h.getCurrentValue().divide(tv, 6, RoundingMode.HALF_UP)
                            .multiply(BigDecimal.valueOf(100)).doubleValue()
            ));
        }

        BigDecimal totalPnl = totalValue.subtract(totalCost);
        double pnlPct = totalCost.compareTo(BigDecimal.ZERO) > 0
                ? totalPnl.divide(totalCost, 6, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100)).doubleValue() : 0.0;
        double dayChangePct = totalValue.compareTo(BigDecimal.ZERO) > 0
                ? totalDayChange.divide(totalValue, 6, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100)).doubleValue() : 0.0;

        return PortfolioSummaryDto.builder()
                .totalValue(totalValue.setScale(2, RoundingMode.HALF_UP))
                .totalCost(totalCost.setScale(2, RoundingMode.HALF_UP))
                .totalPnl(totalPnl.setScale(2, RoundingMode.HALF_UP))
                .totalPnlPercentage(Math.round(pnlPct * 100.0) / 100.0)
                .dayChange(totalDayChange.setScale(2, RoundingMode.HALF_UP))
                .dayChangePercentage(Math.round(dayChangePct * 100.0) / 100.0)
                .holdings(holdings)
                .history(buildHistory(transactions, totalValue))
                .build();
    }

    private List<PortfolioSummaryDto.PortfolioHistoryPointDto> buildHistory(
            List<Transaction> sorted, BigDecimal currentTotalValue) {

        List<PortfolioSummaryDto.PortfolioHistoryPointDto> history = new ArrayList<>();
        BigDecimal running = BigDecimal.ZERO;
        Map<String, BigDecimal> costByDate = new LinkedHashMap<>();

        for (Transaction tx : sorted) {
            String d = tx.getTransactionDate().format(DATE_FMT);
            BigDecimal amt = tx.getQuantity().multiply(tx.getPricePerCoin());
            costByDate.merge(d, tx.getType() == TransactionType.BUY ? amt : amt.negate(), BigDecimal::add);
        }

        for (Map.Entry<String, BigDecimal> e : costByDate.entrySet()) {
            running = running.add(e.getValue());
            history.add(PortfolioSummaryDto.PortfolioHistoryPointDto.builder()
                    .date(e.getKey())
                    .costBasis(running.setScale(2, RoundingMode.HALF_UP))
                    .currentValue(running.setScale(2, RoundingMode.HALF_UP))
                    .build());
        }

        if (!history.isEmpty()) {
            history.get(history.size() - 1).setCurrentValue(currentTotalValue);
        }

        return history;
    }

    private User currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
