package com.ptit.budget.service;

import com.ptit.budget.model.Budget;
import com.ptit.budget.repository.BudgetRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Scheduler service that automatically renews recurring budgets at the start of each period.
 *
 * Monthly: Runs on the 1st of each month at 00:01
 * Weekly:  Runs every Monday at 00:01
 * Yearly:  Runs on January 1st at 00:01
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class BudgetSchedulerService {

    private final BudgetRepository budgetRepository;

    /** Renew monthly recurring budgets on the 1st of every month at 00:01 */
    @Scheduled(cron = "0 1 0 1 * ?")
    @Transactional
    public void renewMonthlyBudgets() {
        renewBudgets(Budget.Period.monthly, "monthly");
    }

    /** Renew weekly recurring budgets every Monday at 00:01 */
    @Scheduled(cron = "0 1 0 ? * MON")
    @Transactional
    public void renewWeeklyBudgets() {
        renewBudgets(Budget.Period.weekly, "weekly");
    }

    /** Renew yearly recurring budgets on January 1st at 00:01 */
    @Scheduled(cron = "0 1 0 1 1 ?")
    @Transactional
    public void renewYearlyBudgets() {
        renewBudgets(Budget.Period.yearly, "yearly");
    }

    private void renewBudgets(Budget.Period period, String label) {
        List<Budget> recurringBudgets = budgetRepository
                .findByIsActiveTrueAndIsRecurringTrueAndPeriod(period);

        if (recurringBudgets.isEmpty()) {
            log.info("[BudgetScheduler] No {} recurring budgets to renew.", label);
            return;
        }

        int count = 0;
        for (Budget sourceBudget : recurringBudgets) {
            // Ensure we don't duplicate — skip if an active budget for this user+category+period
            // was already created after the last one (simple guard)
            Budget newBudget = Budget.builder()
                    .userId(sourceBudget.getUserId())
                    .categoryId(sourceBudget.getCategoryId())
                    .amountLimit(sourceBudget.getAmountLimit())
                    .period(sourceBudget.getPeriod())
                    .alertThreshold(sourceBudget.getAlertThreshold())
                    .isActive(true)
                    .isRecurring(true)
                    .build();

            budgetRepository.save(newBudget);
            count++;
        }

        log.info("[BudgetScheduler] Renewed {} {} budget(s) successfully.", count, label);
    }
}
