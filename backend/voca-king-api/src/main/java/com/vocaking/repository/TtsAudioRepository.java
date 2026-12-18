package com.vocaking.repository;

import com.vocaking.entity.TtsAudio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TtsAudioRepository extends JpaRepository<TtsAudio, Long> {

    Optional<TtsAudio> findByCacheKey(String cacheKey);
}
