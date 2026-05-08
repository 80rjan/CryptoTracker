package com.cryptotracker.dto;

import com.cryptotracker.model.TransactionType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class TransactionDto {

    private Long id;

    @NotBlank
    private String coinId;

    @NotBlank
    private String coinSymbol;

    @NotBlank
    private String coinName;

    private String coinImage;

    @NotNull
    private TransactionType type;

    @NotNull
    @DecimalMin(value = "0.0", inclusive = false)
    private BigDecimal quantity;

    @NotNull
    @DecimalMin(value = "0.0", inclusive = false)
    private BigDecimal pricePerCoin;

    private BigDecimal fees;

    private String exchange;

    private String notes;

    @NotNull
    private LocalDate transactionDate;

    private BigDecimal totalValue;

    private LocalDateTime createdAt;
}
