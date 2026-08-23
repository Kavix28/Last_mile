package com.logistics.tracker.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.util.HashMap;
import java.util.Map;

/**
 * Normalizes PostgreSQL datasource URLs if provided without the "jdbc:" prefix
 * (e.g. Render database connection strings like
 * postgresql://user:pass@host:port/db).
 */
public class DatabaseUrlEnvironmentPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String rawUrl = environment.getProperty("SPRING_DATASOURCE_URL");
        if (rawUrl == null) {
            rawUrl = environment.getProperty("spring.datasource.url");
        }

        if (rawUrl != null) {
            String normalizedUrl = rawUrl.trim();
            if (normalizedUrl.startsWith("postgresql://") || normalizedUrl.startsWith("postgres://")) {
                if (normalizedUrl.startsWith("postgresql://")) {
                    normalizedUrl = "jdbc:" + normalizedUrl;
                } else {
                    normalizedUrl = "jdbc:postgresql://" + normalizedUrl.substring("postgres://".length());
                }
                Map<String, Object> map = new HashMap<>();
                map.put("spring.datasource.url", normalizedUrl);
                map.put("SPRING_DATASOURCE_URL", normalizedUrl);
                environment.getPropertySources().addFirst(new MapPropertySource("databaseUrlNormalizer", map));
            }
        }
    }
}
