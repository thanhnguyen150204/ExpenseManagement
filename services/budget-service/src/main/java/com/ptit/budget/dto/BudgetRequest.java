package com.ptit.budget.dto;

import com.ptit.budget.model.Budget;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BudgetRequest {

    @NotNull(message = "user_id is required")
    private UUID userId;

    private UUID categoryId; // NULL = total budget

    @NotNull(message = "amount_limit is required")
    @DecimalMin(value = "0.01", message = "amount_limit must be greater than 0")
    private BigDecimal amountLimit;

    @NotNull(message = "period is required")
    private Budget.Period period;

    @NotNull(message = "alert_threshold is required")
    @Min(value = 1, message = "alert_threshold must be at least 1")
    @Max(value = 100, message = "alert_threshold must be at most 100")
    private Integer alertThreshold;

    @Builder.Default
    private Boolean isActive = true;

    @Builder.Default
    private Boolean isRecurring = false;
}
