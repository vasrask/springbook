package com.springbook.reading.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.time.LocalDate;

public class ReadingDatesValidator
        implements ConstraintValidator<ValidReadingDates, HasReadingDates> {

    @Override
    public boolean isValid(
            HasReadingDates value,
            ConstraintValidatorContext context) {

        if (value == null) {
            return true;
        }

        LocalDate today = LocalDate.now();

        LocalDate startedAt = value.startedAt();
        LocalDate finishedAt = value.finishedAt();

        if (startedAt != null && startedAt.isAfter(today)) {
            return false;
        }

        if (finishedAt != null && finishedAt.isAfter(today)) {
            return false;
        }

        if (startedAt != null
                && finishedAt != null
                && finishedAt.isBefore(startedAt)) {
            return false;
        }

        return true;
    }
}