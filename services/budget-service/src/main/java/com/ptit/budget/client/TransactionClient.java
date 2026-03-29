package com.ptit.budget.client;

import com.ptit.budget.model.Budget;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Interface để giao tiếp với Transaction Service.
 * Sau này sẽ dùng RestTemplate hoặc OpenFeign để gọi API thật.
 */
public interface TransactionClient {

    /**
     * Lấy tổng số tiền đã chi tiêu của 1 user trong 1 khoảng thời gian theo category
     * @param userId ID của user
     * @param categoryId ID của category (null nếu là tổng ngân sách)
     * @param period Khoảng thời gian (weekly, monthly, yearly)
     * @return Tổng số tiền đã tiêu
     */
    BigDecimal getTotalSpent(UUID userId, UUID categoryId, Budget.Period period);

    /**
     * Lấy tên của Category dựa vào ID
     * (Thường Category cũng nằm bên Transaction Service hoặc Category Service)
     */
    String getCategoryName(UUID categoryId);
}
