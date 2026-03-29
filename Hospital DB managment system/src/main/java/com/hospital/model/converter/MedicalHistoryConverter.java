package com.hospital.model.converter;

import com.hospital.security.PqcEncryptionService;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import org.springframework.context.ApplicationContext;
import org.springframework.context.ApplicationContextAware;
import org.springframework.stereotype.Component;

@Converter
@Component
public class MedicalHistoryConverter implements AttributeConverter<String, String>, ApplicationContextAware {

    private static PqcEncryptionService pqcService;

    @Override
    public void setApplicationContext(@org.springframework.lang.NonNull ApplicationContext applicationContext) {
        pqcService = applicationContext.getBean(PqcEncryptionService.class);
    }

    @Override
    public String convertToDatabaseColumn(String attribute) {
        return (pqcService != null) ? pqcService.encrypt(attribute) : attribute;
    }

    @Override
    public String convertToEntityAttribute(String dbData) {
        return (pqcService != null) ? pqcService.decrypt(dbData) : dbData;
    }
}
