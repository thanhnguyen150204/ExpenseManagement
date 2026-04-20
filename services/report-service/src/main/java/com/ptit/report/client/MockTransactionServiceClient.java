package com.ptit.report.client;

import com.ptit.report.dto.TransactionDTO;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.UUID;

/**
 * Mock client giả lập dữ liệu transaction.
 * Tạo các giao dịch ngẫu nhiên nhưng hợp lý để FE có dữ liệu hiển thị biểu đồ.
 */
@Component
public class MockTransactionServiceClient implements TransactionServiceClient {

    private static final String[] CATEGORIES = {
            "Ăn uống", "Nhà ở", "Di chuyển", "Giải trí", "Mua sắm", "Sức khỏe", "Giáo dục", "Khác"
    };

    private static final Random RANDOM = new Random(42); // seed cố định để data ổn định

    @Override
    public List<TransactionDTO> getTransactions(String userId, LocalDate startDate, LocalDate endDate) {
        return generateMockTransactions(startDate, endDate);
    }

    @Override
    public List<TransactionDTO> getAllTransactions(LocalDate startDate, LocalDate endDate) {
        return generateMockTransactions(startDate, endDate);
    }

    private List<TransactionDTO> generateMockTransactions(LocalDate startDate, LocalDate endDate) {
        List<TransactionDTO> transactions = new ArrayList<>();
        Random rng = new Random(startDate.hashCode()); // seed theo tháng → data ổn định

        LocalDate current = startDate;
        while (!current.isAfter(endDate)) {
            // Mỗi ngày có 2-5 giao dịch chi tiêu
            int expenseCount = 2 + rng.nextInt(4);
            for (int i = 0; i < expenseCount; i++) {
                String category = CATEGORIES[rng.nextInt(CATEGORIES.length)];
                long amount = 50000L + (long) (rng.nextDouble() * 500000); // 50k - 550k
                transactions.add(TransactionDTO.builder()
                        .id(UUID.randomUUID().toString())
                        .userId("mock-user")
                        .amount(BigDecimal.valueOf(amount))
                        .type("expense")
                        .categoryId(UUID.randomUUID().toString())
                        .categoryName(category)
                        .transactionDate(current)
                        .note("Chi tiêu " + category)
                        .build());
            }

            // Mỗi 5-7 ngày có 1 giao dịch thu nhập
            if (current.getDayOfMonth() % 5 == 1) {
                long income = 3000000L + (long) (rng.nextDouble() * 7000000); // 3M - 10M
                transactions.add(TransactionDTO.builder()
                        .id(UUID.randomUUID().toString())
                        .userId("mock-user")
                        .amount(BigDecimal.valueOf(income))
                        .type("income")
                        .categoryId(UUID.randomUUID().toString())
                        .categoryName("Lương")
                        .transactionDate(current)
                        .note("Thu nhập")
                        .build());
            }

            current = current.plusDays(1);
        }

        return transactions;
    }
}
