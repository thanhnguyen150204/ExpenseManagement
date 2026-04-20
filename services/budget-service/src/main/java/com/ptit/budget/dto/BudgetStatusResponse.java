package com.ptit.budget.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BudgetStatusResponse {

    @JsonProperty("budget_id")
    private UUID budgetId;

    @JsonProperty("category_id")
    private UUID categoryId;

    private String category;

    private BigDecimal limit;

    private BigDecimal spent;

    private BigDecimal remaining;

    private Integer percentage;

    private String status; // "on_track", "warning", "exceeded"
}
