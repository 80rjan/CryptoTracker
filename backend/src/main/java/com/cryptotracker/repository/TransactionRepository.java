package com.cryptotracker.repository;

import com.cryptotracker.model.Transaction;
import com.cryptotracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByUserOrderByTransactionDateDesc(User user);

    Optional<Transaction> findByIdAndUser(Long id, User user);

    @Query("SELECT DISTINCT t.coinId FROM Transaction t WHERE t.user = :user")
    List<String> findDistinctCoinIdsByUser(@Param("user") User user);

    @Query("SELECT t FROM Transaction t WHERE t.user = :user ORDER BY t.transactionDate ASC")
    List<Transaction> findByUserOrderByDateAsc(@Param("user") User user);
}
