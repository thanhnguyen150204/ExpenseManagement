package com.ptit.budget.service;
import com.ptit.budget.kafka.KafkaProducerService;
import java.util.Map;
import java.util.HashMap;
import com.ptit.budget.client.TransactionClient;
import com.ptit.budget.dto.BudgetRequest;
import com.ptit.budget.dto.BudgetResponse;
import com.ptit.budget.dto.BudgetStatusResponse;
import com.ptit.budget.exception.ResourceNotFoundException;
import com.ptit.budget.model.Budget;
import com.ptit.budget.repository.BudgetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
@Service
@RequiredArgsConstructor
public class BudgetServiceImpl implements BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionClient transactionClient;
    private final KafkaProducerService kafkaProducerService;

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
    public List<BudgetStatusResponse> getBudgetStatus(UUID userId, Budget.Period period) {
        List<Budget> budgets;
        if (period != null) {
            budgets = budgetRepository.findByUserIdAndPeriod(userId, period);
        } else {
            budgets = budgetRepository.findByUserIdAndIsActiveTrue(userId);
        }

        return budgets.stream().map(budget -> {
            BigDecimal limit = budget.getAmountLimit();
            BigDecimal spent = transactionClient.getTotalSpent(userId, budget.getCategoryId(), budget.getPeriod());
            BigDecimal remaining = limit.subtract(spent);

            int percentage = 0;
            if (limit.compareTo(BigDecimal.ZERO) > 0) {
                percentage = spent.multiply(new BigDecimal("100"))
                        .divide(limit, 2, RoundingMode.HALF_UP)
                        .intValue();
            }

            String status = "on_track";
            if (percentage >= 100) {
                status = "exceeded";
            } else if (percentage >= budget.getAlertThreshold()) {
                status = "warning";
            }
            if(!status.equals("on_track")){
                Map<String,Object> event = new HashMap<>();
                event.put("userId", userId.toString());
                event.put("budgetId", budget.getId().toString());
                event.put("budgetName", budget.getCategoryId().toString());
                event.put("percentage", percentage);
                event.put("spent", spent);
                event.put("limit", limit);
                event.put("status", status);
                kafkaProducerService.publishEvent("budget.alert",event);
            }

            return BudgetStatusResponse.builder()
                    .budgetId(budget.getId())
                    .categoryId(budget.getCategoryId())
                    .category(transactionClient.getCategoryName(budget.getCategoryId()))
                    .limit(limit)
                    .spent(spent)
                    .remaining(remaining)
                    .percentage(percentage)
                    .status(status)
                    .build();
        }).collect(Collectors.toList());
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
