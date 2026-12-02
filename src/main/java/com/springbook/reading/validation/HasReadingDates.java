package com.springbook.reading.validation;

import java.time.LocalDate;

public interface HasReadingDates {
    LocalDate startedAt();
    LocalDate finishedAt();
}