package com.ptit.budget.client;

import com.ptit.budget.model.Budget;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Giả lập (Mock) gọi API sang Transaction Service.
 * Dùng tạm để trả dữ liệu cho FE làm giao diện trước khi nối API thật.
 */
@Component
public class MockTransactionClient implements TransactionClient {

    @Override
    public BigDecimal getTotalSpent(UUID userId, UUID categoryId, Budget.Period period) {
        // Giả lập logic: Trả về một số ngẫu nhiên nhưng có vẻ hợp lý
        // Có thể random từ 500,000 đến 3,000,000 đ
        long min = 500000L;
        long max = 3000000L;
        long spent = min + (long) (Math.random() * (max - min));
        
        return BigDecimal.valueOf(spent);
    }

    @Override
    public String getCategoryName(UUID categoryId) {
        if (categoryId == null) {
            return "Tổng Ngân Sách";
        }
        
        // Giả lập tên của một số UUID cố định, hoặc trả thẳng string
        String idStr = categoryId.toString();
        if (idStr.endsWith("1111")) return "Ăn uống";
        if (idStr.endsWith("2222")) return "Nhà cửa & Tiện ích";
        if (idStr.endsWith("3333")) return "Mua sắm";
        if (idStr.endsWith("4444")) return "Đi chuyển";
        if (idStr.endsWith("5555")) return "Sức khỏe";
        if (idStr.endsWith("6666")) return "Giải trí";
        
        return "Danh mục khác";
    }
}
