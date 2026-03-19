package com.clayora.repository;

import com.clayora.entity.DownloadToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DownloadTokenRepository extends JpaRepository<DownloadToken, Long> {

    Optional<DownloadToken> findByToken(String token);

    Optional<DownloadToken> findByOrderItemId(Long orderItemId);

    void deleteByOrderItemId(Long orderItemId);
}
