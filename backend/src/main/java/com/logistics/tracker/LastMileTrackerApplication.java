package com.logistics.tracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class LastMileTrackerApplication {

    public static void main(String[] args) {
        SpringApplication.run(LastMileTrackerApplication.class, args);
    }
}
