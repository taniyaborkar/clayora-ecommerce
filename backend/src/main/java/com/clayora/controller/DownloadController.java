package com.clayora.controller;

import com.clayora.service.DownloadService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;

@RestController
@RequiredArgsConstructor
public class DownloadController {

    private final DownloadService downloadService;

    /**
     * Open endpoint — the token itself proves purchase.
     * Validates the token, increments download count, then redirects (302) to the digital file URL.
     */
    @GetMapping("/api/downloads/{token}")
    public ResponseEntity<Void> download(@PathVariable String token) {
        String fileUrl = downloadService.processDownload(token);
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(fileUrl))
                .build();
    }
}
