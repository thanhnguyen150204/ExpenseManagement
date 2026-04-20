package com.ptit.budget.dto;

import com.ptit.budget.model.Budget;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BudgetResponse {

    private UUID id;
    private UUID userId;
    private UUID categoryId;
    private BigDecimal amountLimit;
    private Budget.Period period;
    private Integer alertThreshold;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    /**
     * Convert entity to response DTO
     */
    public static BudgetResponse fromEntity(Budget budget) {
        return BudgetResponse.builder()
                .id(budget.getId())
                .userId(budget.getUserId())
                .categoryId(budget.getCategoryId())
                .amountLimit(budget.getAmountLimit())
                .period(budget.getPeriod())
                .alertThreshold(budget.getAlertThreshold())
                .isActive(budget.getIsActive())
                .createdAt(budget.getCreatedAt())
                .updatedAt(budget.getUpdatedAt())
                .build();
    }
}
