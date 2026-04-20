package com.ptit.budget.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Slf4j //log
@Service 
@RequiredArgsConstructor
public class KafkaProducerService{
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    /**
     * @param topic 
     * @param payload (key-value)
     */
    public void publishEvent(String topic, Map<String,Object> payload){
        try{
            String message  = objectMapper.writeValueAsString(payload);
            kafkaTemplate.send(topic, message);
            log.info("Event published [{}]", topic);
        }catch(Exception e){
            log.error("Kafka publish failed [{}]: {}",topic, e.getMessage());
        }
    }

}