package com.cryptotracker.service;

import com.cryptotracker.dto.TransactionDto;
import com.cryptotracker.model.Transaction;
import com.cryptotracker.model.User;
import com.cryptotracker.repository.TransactionRepository;
import com.cryptotracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<TransactionDto> getAll() {
        return transactionRepository.findByUserOrderByTransactionDateDesc(currentUser())
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TransactionDto getById(Long id) {
        return toDto(findOwnedOrThrow(id));
    }

    public TransactionDto create(TransactionDto dto) {
        User user = currentUser();
        Transaction tx = Transaction.builder()
                .coinId(dto.getCoinId())
                .coinSymbol(dto.getCoinSymbol().toUpperCase())
                .coinName(dto.getCoinName())
                .coinImage(dto.getCoinImage())
                .type(dto.getType())
                .quantity(dto.getQuantity())
                .pricePerCoin(dto.getPricePerCoin())
                .fees(dto.getFees())
                .exchange(dto.getExchange())
                .notes(dto.getNotes())
                .transactionDate(dto.getTransactionDate())
                .user(user)
                .build();
        return toDto(transactionRepository.save(tx));
    }

    public TransactionDto update(Long id, TransactionDto dto) {
        Transaction tx = findOwnedOrThrow(id);
        tx.setCoinId(dto.getCoinId());
        tx.setCoinSymbol(dto.getCoinSymbol().toUpperCase());
        tx.setCoinName(dto.getCoinName());
        tx.setCoinImage(dto.getCoinImage());
        tx.setType(dto.getType());
        tx.setQuantity(dto.getQuantity());
        tx.setPricePerCoin(dto.getPricePerCoin());
        tx.setFees(dto.getFees());
        tx.setExchange(dto.getExchange());
        tx.setNotes(dto.getNotes());
        tx.setTransactionDate(dto.getTransactionDate());
        return toDto(transactionRepository.save(tx));
    }

    public void delete(Long id) {
        Transaction tx = findOwnedOrThrow(id);
        transactionRepository.delete(tx);
    }

    private Transaction findOwnedOrThrow(Long id) {
        return transactionRepository.findByIdAndUser(id, currentUser())
                .orElseThrow(() -> new RuntimeException("Transaction not found"));
    }

    private User currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private TransactionDto toDto(Transaction tx) {
        TransactionDto dto = new TransactionDto();
        dto.setId(tx.getId());
        dto.setCoinId(tx.getCoinId());
        dto.setCoinSymbol(tx.getCoinSymbol());
        dto.setCoinName(tx.getCoinName());
        dto.setCoinImage(tx.getCoinImage());
        dto.setType(tx.getType());
        dto.setQuantity(tx.getQuantity());
        dto.setPricePerCoin(tx.getPricePerCoin());
        dto.setFees(tx.getFees());
        dto.setExchange(tx.getExchange());
        dto.setNotes(tx.getNotes());
        dto.setTransactionDate(tx.getTransactionDate());
        dto.setTotalValue(tx.getTotalValue());
        dto.setCreatedAt(tx.getCreatedAt());
        return dto;
    }
}
