package com.ptit.budget.service;

import com.ptit.budget.dto.BudgetRequest;
import com.ptit.budget.dto.BudgetResponse;

import java.util.List;
import java.util.UUID;

public interface BudgetService {
    BudgetResponse createBudget(BudgetRequest request);
    List<BudgetResponse> getAllBudgetsByUserId(UUID userId);
    BudgetResponse getBudgetById(UUID id);
    BudgetResponse updateBudget(UUID id, BudgetRequest request);
    void deleteBudget(UUID id);
}
