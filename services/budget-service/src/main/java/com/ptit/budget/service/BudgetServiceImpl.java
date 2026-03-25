package com.ptit.budget.service;

import com.ptit.budget.dto.BudgetRequest;
import com.ptit.budget.dto.BudgetResponse;
import com.ptit.budget.exception.ResourceNotFoundException;
import com.ptit.budget.model.Budget;
import com.ptit.budget.repository.BudgetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BudgetServiceImpl implements BudgetService {

    private final BudgetRepository budgetRepository;

    @Override
    public BudgetResponse createBudget(BudgetRequest request) {
        Budget budget = Budget.builder()
                .userId(request.getUserId())
                .categoryId(request.getCategoryId())
                .amountLimit(request.getAmountLimit())
                .period(request.getPeriod())
                .alertThreshold(request.getAlertThreshold())
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .build();

        Budget savedBudget = budgetRepository.save(budget);
        return BudgetResponse.fromEntity(savedBudget);
    }

    @Override
    public List<BudgetResponse> getAllBudgetsByUserId(UUID userId) {
        List<Budget> budgets = budgetRepository.findByUserId(userId);
        return budgets.stream()
                .map(BudgetResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public BudgetResponse getBudgetById(UUID id) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found with id: " + id));
        return BudgetResponse.fromEntity(budget);
    }

    @Override
    public BudgetResponse updateBudget(UUID id, BudgetRequest request) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found with id: " + id));

        budget.setUserId(request.getUserId());
        budget.setCategoryId(request.getCategoryId());
        budget.setAmountLimit(request.getAmountLimit());
        budget.setPeriod(request.getPeriod());
        budget.setAlertThreshold(request.getAlertThreshold());
        if (request.getIsActive() != null) {
            budget.setIsActive(request.getIsActive());
        }

        Budget updatedBudget = budgetRepository.save(budget);
        return BudgetResponse.fromEntity(updatedBudget);
    }

    @Override
    public void deleteBudget(UUID id) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found with id: " + id));
        budgetRepository.delete(budget);
    }
}
