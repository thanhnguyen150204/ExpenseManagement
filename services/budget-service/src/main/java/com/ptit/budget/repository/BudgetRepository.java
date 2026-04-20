package com.ptit.budget.repository;

import com.ptit.budget.model.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, UUID> {

    List<Budget> findByUserId(UUID userId);

    List<Budget> findByUserIdAndIsActiveTrue(UUID userId);

    List<Budget> findByUserIdAndPeriod(UUID userId, Budget.Period period);

    List<Budget> findByIsActiveTrueAndIsRecurringTrueAndPeriod(Budget.Period period);
}
