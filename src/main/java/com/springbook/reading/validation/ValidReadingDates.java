package com.springbook.reading.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Documented
@Constraint(validatedBy = ReadingDatesValidator.class)
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidReadingDates {

    String message() default "Reading dates cannot be in the future; finished date must be on or after start date.";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}