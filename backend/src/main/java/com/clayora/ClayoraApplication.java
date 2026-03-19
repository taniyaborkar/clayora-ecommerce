package com.clayora;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class ClayoraApplication {
    public static void main(String[] args) {
        SpringApplication.run(ClayoraApplication.class, args);
    }
}
