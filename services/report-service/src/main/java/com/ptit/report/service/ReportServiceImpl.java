package com.ptit.report.service;

import com.ptit.report.client.TransactionServiceClient;
import com.ptit.report.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private final TransactionServiceClient transactionClient;

    /**
     * GET /reports/summary?month=3&year=2026
     * Tổng hợp thu/chi/tiết kiệm trong 1 tháng
     */
    @Override
    public SummaryResponse getSummary(Integer month, Integer year) {
        LocalDate now = LocalDate.now();
        int m = (month != null) ? month : now.getMonthValue();
        int y = (year != null) ? year : now.getYear();

        YearMonth ym = YearMonth.of(y, m);
        LocalDate startDate = ym.atDay(1);
        LocalDate endDate = ym.atEndOfMonth();

        List<TransactionDTO> transactions = transactionClient.getAllTransactions(startDate, endDate);

        BigDecimal totalIncome = transactions.stream()
                .filter(t -> "income".equals(t.getType()))
                .map(TransactionDTO::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalExpense = transactions.stream()
                .filter(t -> "expense".equals(t.getType()))
                .map(TransactionDTO::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal netBalance = totalIncome.subtract(totalExpense);

        double savingRate = 0.0;
        if (totalIncome.compareTo(BigDecimal.ZERO) > 0) {
            savingRate = netBalance.multiply(new BigDecimal("100"))
                    .divide(totalIncome, 1, RoundingMode.HALF_UP)
                    .doubleValue();
        }

        return SummaryResponse.builder()
                .totalIncome(totalIncome)
                .totalExpense(totalExpense)
                .netBalance(netBalance)
                .savingRate(savingRate)
                .transactionCount(transactions.size())
                .build();
    }

    /**
     * GET /reports/by-category?start_date=2026-03-01&end_date=2026-03-31
     * Phân tích chi tiêu theo danh mục
     */
    @Override
    public List<CategoryBreakdownResponse> getByCategory(String startDate, String endDate) {
        LocalDate now = LocalDate.now();
        LocalDate start = (startDate != null) ? LocalDate.parse(startDate) : now.withDayOfMonth(1);
        LocalDate end = (endDate != null) ? LocalDate.parse(endDate) : YearMonth.from(now).atEndOfMonth();

        List<TransactionDTO> transactions = transactionClient.getAllTransactions(start, end);

        // Chỉ lấy chi tiêu (expense)
        List<TransactionDTO> expenses = transactions.stream()
                .filter(t -> "expense".equals(t.getType()))
                .collect(Collectors.toList());

        BigDecimal totalExpense = expenses.stream()
                .map(TransactionDTO::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Group by category name
        Map<String, BigDecimal> categoryTotals = expenses.stream()
                .collect(Collectors.groupingBy(
                        TransactionDTO::getCategoryName,
                        Collectors.reducing(BigDecimal.ZERO, TransactionDTO::getAmount, BigDecimal::add)
                ));

        return categoryTotals.entrySet().stream()
                .map(entry -> {
                    double percentage = 0.0;
                    if (totalExpense.compareTo(BigDecimal.ZERO) > 0) {
                        percentage = entry.getValue().multiply(new BigDecimal("100"))
                                .divide(totalExpense, 1, RoundingMode.HALF_UP)
                                .doubleValue();
                    }
                    return CategoryBreakdownResponse.builder()
                            .category(entry.getKey())
                            .total(entry.getValue())
                            .percentage(percentage)
                            .build();
                })
                .sorted((a, b) -> b.getTotal().compareTo(a.getTotal())) // Sắp xếp giảm dần
                .collect(Collectors.toList());
    }

    /**
     * GET /reports/trends?months=6
     * Xu hướng thu/chi theo tháng trong N tháng gần nhất
     */
    @Override
    public List<TrendResponse> getTrends(Integer months) {
        int n = (months != null) ? months : 6;
        LocalDate now = LocalDate.now();
        List<TrendResponse> trends = new ArrayList<>();

        for (int i = n - 1; i >= 0; i--) {
            YearMonth ym = YearMonth.from(now.minusMonths(i));
            LocalDate startDate = ym.atDay(1);
            LocalDate endDate = ym.atEndOfMonth();

            List<TransactionDTO> transactions = transactionClient.getAllTransactions(startDate, endDate);

            BigDecimal income = transactions.stream()
                    .filter(t -> "income".equals(t.getType()))
                    .map(TransactionDTO::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal expense = transactions.stream()
                    .filter(t -> "expense".equals(t.getType()))
                    .map(TransactionDTO::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            trends.add(TrendResponse.builder()
                    .month(ym.format(DateTimeFormatter.ofPattern("yyyy-MM")))
                    .income(income)
                    .expense(expense)
                    .build());
        }

        return trends;
    }

    /**
     * GET /reports/daily?month=3&year=2026
     * Chi tiết thu/chi theo từng ngày trong tháng
     */
    @Override
    public List<DailyResponse> getDaily(Integer month, Integer year) {
        LocalDate now = LocalDate.now();
        int m = (month != null) ? month : now.getMonthValue();
        int y = (year != null) ? year : now.getYear();

        YearMonth ym = YearMonth.of(y, m);
        LocalDate startDate = ym.atDay(1);
        LocalDate endDate = ym.atEndOfMonth();

        List<TransactionDTO> transactions = transactionClient.getAllTransactions(startDate, endDate);

        // Group by date
        Map<LocalDate, List<TransactionDTO>> byDate = transactions.stream()
                .collect(Collectors.groupingBy(TransactionDTO::getTransactionDate));

        List<DailyResponse> dailyList = new ArrayList<>();
        LocalDate current = startDate;
        while (!current.isAfter(endDate)) {
            List<TransactionDTO> dayTransactions = byDate.getOrDefault(current, Collections.emptyList());

            BigDecimal income = dayTransactions.stream()
                    .filter(t -> "income".equals(t.getType()))
                    .map(TransactionDTO::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal expense = dayTransactions.stream()
                    .filter(t -> "expense".equals(t.getType()))
                    .map(TransactionDTO::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            dailyList.add(DailyResponse.builder()
                    .date(current.toString())
                    .income(income)
                    .expense(expense)
                    .build());

            current = current.plusDays(1);
        }

        return dailyList;
    }
}
