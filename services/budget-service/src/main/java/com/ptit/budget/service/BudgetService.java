package com.ptit.budget.service;

import com.ptit.budget.dto.BudgetRequest;
import com.ptit.budget.dto.BudgetResponse;
import com.ptit.budget.dto.BudgetStatusResponse;
import com.ptit.budget.model.Budget;

import java.util.List;
import java.util.UUID;

public interface BudgetService {
    BudgetResponse createBudget(BudgetRequest request);
    List<BudgetResponse> getAllBudgetsByUserId(UUID userId);
    BudgetResponse getBudgetById(UUID id);
    List<BudgetStatusResponse> getBudgetStatus(UUID userId, Budget.Period period);
    BudgetResponse updateBudget(UUID id, BudgetRequest request);
    void deleteBudget(UUID id);
}
